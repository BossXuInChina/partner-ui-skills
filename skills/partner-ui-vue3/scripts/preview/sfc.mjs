import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const componentPackages = new Set([
  '@workbench/ui-vue3',
  'huawei-partner-ai-ui',
  '@opentiny/tiny-robot',
]);

function componentName(script, file) {
  const nameProperty = (object) =>
    object?.properties?.find(
      (prop) =>
        (prop.key?.name ?? prop.key?.value) === 'name' && prop.value?.type === 'StringLiteral',
    )?.value.value;
  for (const node of script?.scriptSetupAst ?? []) {
    const call = node.type === 'ExpressionStatement' && node.expression;
    if (call?.callee?.name === 'defineOptions') {
      const name = nameProperty(call.arguments[0]);
      if (name) return name;
    }
  }
  for (const node of script?.scriptAst ?? []) {
    if (node.type === 'ExportDefaultDeclaration') {
      const name = nameProperty(node.declaration.arguments?.[0] ?? node.declaration);
      if (name) return name;
    }
  }
  return (basename(file, '.vue').match(/[a-z\d]+/gi) ?? ['Component'])
    .map((segment) => segment[0].toUpperCase() + segment.slice(1))
    .join('');
}

// These public exports in the locked packages render a fragment or Teleport,
// or delegate their root to one. AiToast explicitly forwards $attrs to its toast.
const nonInheritingComponents = new Set([
  'GlobalMessageStack',
  'WorkbenchCascaderOverflow',
  'WorkbenchDrawer',
  'WorkbenchFeedbackDialog',
  'WorkbenchManagementFormModal',
  'WorkbenchMessage',
  'WorkbenchModal',
  'WorkbenchNestedConfirmation',
  'WorkbenchPopconfirm',
  'WorkbenchPopover',
  'WorkbenchTooltip',
  'BusinessOverlayHost',
  'UiDialog',
]);
const pascalTag = (tag) =>
  tag.replace(/(^|-)([a-z])/g, (_, _separator, letter) => letter.toUpperCase());
const returned = (fn) =>
  fn?.body?.type === 'BlockStatement'
    ? fn.body.body.find((node) => node.type === 'ReturnStatement')?.argument
    : fn?.body;

function componentBindings(statements) {
  const packages = new Map();
  const local = new Map();
  const asyncHelpers = new Set(['defineAsyncComponent']);
  function register(name, source, exported = name) {
    if (componentPackages.has(source)) packages.set(name, exported);
    else if (source?.endsWith('.vue')) local.set(name, source);
  }
  for (const node of statements) {
    if (node.type !== 'ImportDeclaration' || node.importKind === 'type') continue;
    for (const binding of node.specifiers) {
      if (binding.importKind === 'type') continue;
      register(binding.local.name, node.source.value, binding.imported?.name);
      if (node.source.value === 'vue' && binding.imported?.name === 'defineAsyncComponent')
        asyncHelpers.add(binding.local.name);
    }
  }
  function visit(node) {
    if (node.type === 'VariableDeclarator' && asyncHelpers.has(node.init?.callee?.name)) {
      const result = returned(node.init.arguments[0]);
      const then = result?.callee?.property?.name === 'then';
      const imported = then ? result.callee.object : result;
      const source =
        imported?.type === 'ImportExpression'
          ? imported.source?.value
          : imported?.callee?.type === 'Import'
            ? imported.arguments[0]?.value
            : undefined;
      const selector = then && result.arguments[0];
      const selection = returned(selector);
      const destructured = selector?.params?.[0]?.properties?.find(
        (p) => p.value?.name === selection?.name,
      );
      register(node.id.name, source, selection?.property?.name ?? destructured?.key?.name);
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.filter((item) => item?.type).forEach(visit);
      else if (child?.type) visit(child);
    }
  }
  statements.forEach(visit);
  return { packages, local };
}

// A local SFC can forward its caller's usage marker only when it has a DOM
// root. Inspect actual local wrapper chains, including aliases such as @scaffold.
export function localUsageTargets(compiler, resolveSfc) {
  const accepts = new Map();
  function canInherit(importer, specifier) {
    const file = resolveSfc(importer, specifier);
    if (!file) return false;
    if (accepts.has(file)) return accepts.get(file);
    accepts.set(file, false); // Recursive component chains need a concrete root.
    const { descriptor } = compiler.parse(readFileSync(file, 'utf8'), { filename: file });
    const roots = (descriptor.template?.ast?.children ?? []).filter(
      (node) => node.type !== 3 && !(node.type === 2 && !node.content.trim()),
    );
    if (!roots.length || !roots.every((node) => node.type === 1)) return false;
    const directive = (node, names) =>
      node.props.some((prop) => prop.type === 7 && names.includes(prop.name));
    if (
      roots.length > 1 &&
      !(
        directive(roots[0], ['if']) &&
        roots.slice(1).every((node) => directive(node, ['else', 'else-if']))
      )
    )
      return false;
    let bindings;
    const supported = roots.every((node) => {
      if (directive(node, ['for'])) return false;
      if (node.tagType === 0) return true;
      if (!bindings) {
        const statements = [descriptor.script, descriptor.scriptSetup].filter(Boolean).flatMap(
          (block) =>
            compiler.babelParse(block.content, {
              sourceType: 'module',
              plugins: block.lang === 'ts' ? ['typescript'] : [],
            }).program.body,
        );
        bindings = componentBindings(statements);
      }
      const tag = pascalTag(node.tag);
      const child = bindings.local.get(node.tag) ?? bindings.local.get(tag);
      if (child) return canInherit(file, child);
      const exported = bindings.packages.get(node.tag) ?? bindings.packages.get(tag);
      return exported && !nonInheritingComponents.has(exported);
    });
    accepts.set(file, supported);
    return supported;
  }
  return canInherit;
}

function sourceTags(file, name, lineOffset, script, acceptsUsage) {
  const { packages, local } = componentBindings([
    ...(script?.scriptAst ?? []),
    ...(script?.scriptSetupAst ?? []),
  ]);
  return (node) => {
    if (node.type !== 1 || node.tag === 'template') return;
    const pascal = pascalTag(node.tag);
    const exported = packages.get(node.tag) ?? packages.get(pascal);
    const specifier = local.get(node.tag) ?? local.get(pascal);
    // Native elements and public UI components can expose anchors. Local SFCs
    // annotate their own roots, keeping the child's source location intact.
    const position = file + ':' + (lineOffset + node.loc.start.line);
    let attributes;
    if (node.tagType === 0 || (exported && !nonInheritingComponents.has(exported)))
      attributes = { 'data-vue-source': position, 'data-vue-component': name };
    else if (specifier && acceptsUsage(specifier)) attributes = { 'data-vue-usage': position };
    else return;
    for (const [key, value] of Object.entries(attributes)) {
      const original = node.props.findIndex(
        (prop) => prop.name === key || (prop.name === 'bind' && prop.arg?.content === key),
      );
      if (original !== -1) node.props.splice(original, 1);
      node.props.push({
        type: 6, // Vue compiler AST Attribute node
        name: key,
        value: { type: 2, content: value, loc: node.loc },
        loc: node.loc,
      });
    }
  };
}

function diagnostic(error, file, offset = 0) {
  const loc = error.loc?.start ?? error.loc;
  return {
    text: error.message ?? String(error),
    location: {
      file,
      line: (loc?.line ?? error.line ?? 1) + offset,
      column: (loc?.column ?? 1) - 1,
    },
  };
}

function templateTip(tip, file, start) {
  if (typeof tip !== 'string') return diagnostic(tip, file, start.line - 1);
  // compiler-sfc serializes structured warnings as a message plus a numbered code frame.
  const frame = /^(\d+)\s*\|  [^\n]*\n\s*\|  ( *)\^/m.exec(tip);
  const line = frame ? Number(frame[1]) : 1;
  return {
    text: tip.split(/\n\d+\s*\|/)[0],
    location: {
      file,
      line: start.line + line - 1,
      column: (frame?.[2].length ?? 0) + (line === 1 ? start.column - 1 : 0),
    },
  };
}

export function compileSfc({
  compiler,
  file,
  label,
  tags,
  parts,
  fs,
  isProd,
  checkImports,
  acceptsUsage,
}) {
  const source = readFileSync(file, 'utf8');
  const parsed = compiler.parse(source, { filename: file });
  const { descriptor } = parsed;
  const errors = parsed.errors.map((error) => diagnostic(error, label));
  const tips = [];
  for (const block of [descriptor.script, descriptor.scriptSetup].filter(Boolean))
    errors.push(...checkImports(block.content, block.loc.start));
  const id = createHash('sha256').update(label).digest('hex').slice(0, 12);
  const scopeId = 'data-v-' + id;
  const blocks = [
    descriptor.script,
    descriptor.scriptSetup,
    descriptor.template,
    ...descriptor.styles,
  ].filter(Boolean);
  const supported = new Map([
    [descriptor.script, ['js', 'ts']],
    [descriptor.scriptSetup, ['js', 'ts']],
    [descriptor.template, ['html']],
  ]);
  for (const block of blocks) {
    const languages = supported.get(block) ?? ['css'];
    if (block.src || (block.lang && !languages.includes(block.lang)) || block.module) {
      const issue = block.src
        ? 'external src'
        : block.module
          ? 'CSS modules'
          : 'lang=' + block.lang;
      errors.push(
        diagnostic(`Unsupported <${block.type}> ${issue}`, label, block.loc.start.line - 1),
      );
    }
  }
  if (errors.length) return { errors };

  let script;
  let contents = 'const __puiComponent = {};';
  let render;
  if (descriptor.script || descriptor.scriptSetup) {
    try {
      script = compiler.compileScript(descriptor, {
        id,
        isProd,
        genDefaultAs: '__puiComponent',
        fs,
      });
      contents = script.content;
    } catch (error) {
      errors.push(diagnostic(error, label));
    }
  }
  if (descriptor.template) {
    const offset = descriptor.template.loc.start.line - 1;
    const template = compiler.compileTemplate({
      filename: file,
      source: descriptor.template.content,
      id,
      scoped: descriptor.styles.some((style) => style.scoped),
      slotted: descriptor.slotted,
      isProd,
      compilerOptions: {
        bindingMetadata: script?.bindings,
        expressionPlugins: ['typescript'],
        nodeTransforms: tags
          ? [sourceTags(label, componentName(script, file), offset, script, acceptsUsage)]
          : [],
      },
    });
    errors.push(...template.errors.map((error) => diagnostic(error, label, offset)));
    tips.push(
      ...template.tips.map((tip) => templateTip(tip, label, descriptor.template.loc.start)),
    );
    render = template.code;
    contents +=
      '\nimport { render as __puiRender } from "pui-sfc-template";\n__puiComponent.render = __puiRender;';
  }
  if (descriptor.styles.some((style) => style.scoped))
    contents += `\n__puiComponent.__scopeId = "${scopeId}";`;
  const css = [];
  for (const style of descriptor.styles) {
    const result = compiler.compileStyle({
      source: style.content,
      filename: file,
      id: scopeId,
      scoped: style.scoped,
      isProd,
    });
    errors.push(
      ...result.errors.map((error) => diagnostic(error, label, style.loc.start.line - 1)),
    );
    css.push(result.code);
  }
  if (errors.length) return { errors };
  parts.set(file, { template: render, style: css.join('\n') });
  if (css.length) {
    contents += '\nimport "pui-sfc-style";';
  }
  // esbuild lowers import('./Card.vue') to a namespace without Symbol.toStringTag
  // in a single bundle. Vue also accepts this standard interop marker when
  // unwrapping a component returned by a defineAsyncComponent loader.
  return {
    contents: contents + '\nexport const __esModule = true;\nexport default __puiComponent;',
    loader: 'ts',
    tips,
  };
}
