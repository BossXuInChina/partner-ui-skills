import { lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { posix, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const excluded =
  /(^|\/)(?:__tests__|tests|__mocks__|mocks?|preview(?:-entry)?|node_modules|dist|vendor|\.git|\.cache|\.artifacts)\/|\.(?:test|spec|mock|d)\.[cm]?[jt]sx?$/;
const extensions = ['', '.ts', '.js', '.vue', '.tsx', '.jsx', '/index.ts', '/index.js'];
const member = (node) => (node.computed ? node.property.value : node.property.name);

// Use Vue's own binding resolution for kebab-case tags, slots and :is expressions.
// Nothing from the feature is executed, including when exporting without node_modules.
function dependencies(file, source) {
  const {
    parse,
    compileTemplate,
    babelParse,
    walk,
    walkIdentifiers,
  } = require('../preview-toolchain/compiler-sfc.cjs');
  const ast = (code, jsx = false) =>
    babelParse(code, {
      sourceType: 'module',
      plugins: ['typescript', ...(jsx ? ['jsx'] : [])],
    });
  const scripts = [];
  let template;
  if (file.endsWith('.vue')) {
    const { descriptor, errors } = parse(source, { filename: file });
    if (errors.length) throw errors[0];
    template = descriptor.template;
    for (const block of [descriptor.script, descriptor.scriptSetup]) {
      if (block) scripts.push(ast(block.content, block.lang?.endsWith('x')));
    }
  } else scripts.push(ast(source, file.endsWith('x')));

  const imports = [];
  const used = new Set();
  const bindings = Object.create(null);
  const add = (path, name, local, exported) => {
    if (local) bindings[local] = 'setup-const';
    imports.push({ path, name, local, exported });
  };
  for (const script of scripts) {
    walkIdentifiers(script, (id, parent) => {
      used.add(id.name);
      if (parent?.type === 'MemberExpression' && parent.object === id)
        used.add(id.name + '.' + member(parent));
    });
    for (const node of script.program.body) {
      if (!node.source || node.importKind === 'type' || node.exportKind === 'type') continue;
      if (!node.specifiers?.length) add(node.source.value);
      for (const spec of node.specifiers ?? []) {
        if (spec.importKind === 'type' || spec.exportKind === 'type') continue;
        if (node.type === 'ImportDeclaration')
          add(node.source.value, spec.imported?.name, spec.local.name);
        else add(node.source.value, spec.local?.name, undefined, spec.exported?.name);
      }
    }
    let asyncBinding;
    walk(script, {
      enter(node) {
        if (
          node.type === 'VariableDeclarator' &&
          node.init?.callee?.name === 'defineAsyncComponent'
        ) {
          asyncBinding = node.id.name;
          bindings[asyncBinding] = 'setup-const';
        }
        if (node.type === 'JSXIdentifier') used.add(node.name);
        if (node.type !== 'CallExpression' || node.callee.type !== 'Import') return;
        const path = node.arguments[0]?.value;
        if (typeof path !== 'string') return;
        add(path, undefined, asyncBinding);
      },
      leave(node) {
        if (node.type === 'VariableDeclarator' && node.id.name === asyncBinding)
          asyncBinding = undefined;
        if (
          node.type !== 'CallExpression' ||
          node.callee.type !== 'MemberExpression' ||
          member(node.callee) !== 'then' ||
          node.callee.object.callee?.type !== 'Import'
        )
          return;
        const path = node.callee.object.arguments[0]?.value;
        const fn = node.arguments[0];
        const param = fn?.params?.[0];
        if (!param || typeof path !== 'string') return;
        if (param.type === 'ObjectPattern') {
          for (const prop of param.properties) if (prop.key) add(path, prop.key.name, asyncBinding);
        } else if (fn.body.type === 'MemberExpression' && fn.body.object.name === param.name) {
          add(path, member(fn.body), asyncBinding);
        }
      },
    });
  }
  if (template) {
    const { code, errors } = compileTemplate({
      source: template.content,
      filename: file,
      id: 'inventory',
      compilerOptions: { bindingMetadata: bindings, expressionPlugins: ['typescript'] },
    });
    if (errors.length) throw errors[0];
    walk(ast(code), {
      enter(node) {
        if (node.type !== 'MemberExpression') return;
        if (node.object.name === '$setup') used.add(member(node));
        if (node.object.object?.name === '$setup')
          used.add(member(node.object) + '.' + member(node));
      },
    });
  }
  return imports.flatMap(({ path, name, local, exported }) => {
    if (local && !used.has(local)) return [];
    if (local && !name && !path.startsWith('.'))
      return [...used]
        .filter((key) => key.startsWith(local + '.'))
        .map((key) => ({ path, name: key.slice(local.length + 1) }));
    return [{ path, name, exported }];
  });
}

export function inventory(manifest, read) {
  const { components: contracts, sources } = require('../../references/component-contracts.json');
  const pages = new Set(manifest.pages.map((page) => page.file));
  const local = new Set();
  const cache = new Map();
  for (const page of manifest.pages) {
    const components = new Set();
    const visited = new Set();
    function visit(file, selected) {
      const key = file + '#' + (selected ?? '*');
      if (visited.has(key) || excluded.test(file)) return;
      visited.add(key);
      if (!cache.has(file)) {
        const source = read(file);
        if (source === undefined) throw new Error('DELIVERY_SOURCE_MISSING: ' + file);
        try {
          cache.set(file, dependencies(file, source));
        } catch (error) {
          throw new Error('DELIVERY_SOURCE_INVALID: ' + file + ': ' + error.message);
        }
      }
      if (file.endsWith('.vue') && !pages.has(file)) local.add(file);
      for (const { path, name, exported } of cache.get(file)) {
        if (exported && selected && selected !== exported) continue;
        if (name && contracts[name]?.package === path.replace(/\/demo$/, '')) components.add(name);
        if (!path.startsWith('.')) continue;
        const base = posix.join(posix.dirname(file), path);
        if (base.startsWith('../') || excluded.test(base)) continue;
        const target = extensions
          .map((ext) => base + ext)
          .find(
            (candidate) =>
              /\.(?:vue|[cm]?[jt]sx?)$/.test(candidate) && read(candidate) !== undefined,
          );
        if (target) visit(target, name);
      }
    }
    visit(page.file);
    page.components = [...components].sort();
    const packages = new Set(page.components.map((name) => contracts[name].package));
    page.componentPackages = Object.fromEntries(
      sources.filter(({ name }) => packages.has(name)).map(({ name, version }) => [name, version]),
    );
  }
  const previous = manifest.customComponents ?? [];
  manifest.customComponents = [...local].sort().map(
    (file) =>
      previous.find((entry) => entry.file === file) ?? {
        name: posix.basename(file, '.vue'),
        file,
        reason: '页面引用的本地 Vue 组件，具体业务用途待确认。',
        suggestedPackageComponent: null,
      },
  );
  // Inline compositions (e.g. the dashboard SVG) have no separate SFC.
  for (const entry of previous) {
    if (
      pages.has(entry.file) &&
      (entry.name !== 'DashboardTrendChart' || /<svg\b/.test(read(entry.file)))
    )
      manifest.customComponents.push(entry);
  }
}

const start = '<!-- component-inventory -->';
const end = '<!-- /component-inventory -->';
export function componentSummary(manifest) {
  return [
    start,
    '## 组件清单',
    '',
    ...manifest.pages.flatMap((page) => [
      '- 页面 `' + page.file + '`',
      '  - 标准组件 ' + (page.components.join('、') || '无'),
      '  - 使用的消费包 ' +
        (Object.entries(page.componentPackages ?? {})
          .map(([name, version]) => name + '@' + version)
          .join('、') || '无'),
    ]),
    ...manifest.customComponents.map(({ name, file }) => '- ' + name + ' 位于 `' + file + '`'),
    ...(manifest.componentGaps ?? []).map(g => '- 待确认 ' + g.file + ':' + g.line + ' ' + g.message),
    end,
  ].join('\n');
}

export function syncInventory(root, gaps) {
  const filename = resolve(root, 'delivery.json');
  if (!lstatSync(filename, { throwIfNoEntry: false })?.isFile()) return;
  const original = readFileSync(filename, 'utf8');
  const manifest = JSON.parse(original);
  if (
    !manifest.feature ||
    !manifest.template ||
    !Array.isArray(manifest.pages) ||
    !manifest.pages.length ||
    !Array.isArray(manifest.packages) ||
    !('skillVersion' in manifest)
  )
    return;
  const sources = new Map();
  const read = (file) => {
    if (sources.has(file)) return sources.get(file);
    if (file.split('/').some((part) => !part || part === '..' || /[:\\]/.test(part)))
      throw new Error('DELIVERY_SOURCE_INVALID: ' + file);
    let path = root;
    let stat;
    for (const part of file.split('/')) {
      path = resolve(path, part);
      stat = lstatSync(path, { throwIfNoEntry: false });
      if (!stat || stat.isSymbolicLink()) return;
    }
    if (stat.isFile()) sources.set(file, readFileSync(path, 'utf8'));
    return sources.get(file);
  };
  inventory(manifest, read);
  if (gaps && !gaps.length) delete manifest.componentGaps;
  if (gaps?.length) manifest.componentGaps = gaps.map(({ file, line, message }) => ({ file, line, message }));
  const json = JSON.stringify(manifest, null, 2) + '\n';
  if (json !== original) writeFileSync(filename, json);
  const doc = resolve(root, 'DELIVERY.md');
  if (!lstatSync(doc, { throwIfNoEntry: false })?.isFile()) return;
  const text = readFileSync(doc, 'utf8');
  const from = text.indexOf(start);
  const to = text.indexOf(end, from);
  const summary = componentSummary(manifest);
  const updated =
    from === -1
      ? text.trimEnd() + '\n\n' + summary + '\n'
      : to === -1
        ? text
        : text.slice(0, from) + summary + text.slice(to + end.length);
  if (updated !== text) writeFileSync(doc, updated);
}
