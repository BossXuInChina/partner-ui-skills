#!/usr/bin/env node
import { createRequire } from 'node:module';
import { requirePublicUi } from './check_vue.mjs';
import { syncInventory } from './preview/component-inventory.mjs';
import {
  copyFileSync,
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { FEATURE_TEMPLATES, readFeaturePackageIdentity } from './new_feature.mjs';

const script = fileURLToPath(import.meta.url);
const defaultSkillRoot = resolve(dirname(script), '..');
const usage =
  'node scripts/export_project.mjs --feature <feature-dir> --out <new-project-dir> [--vendor-mode copy|relative] [--json]';
const readJSON = (file) => JSON.parse(readFileSync(file, 'utf8'));
const pathExists = (file) => lstatSync(file, { throwIfNoEntry: false });
const portable = (path) => path.split(sep).join('/');
const excludedDirectories = new Set([
  'preview',
  'node_modules',
  'dist',
  '.git',
  '.artifacts',
  '.cache',
]);

function contains(root, target) {
  const path = relative(root, target);
  return path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path);
}

function overlaps(first, second) {
  return contains(first, second) || contains(second, first);
}

function readFeature(directory) {
  for (const file of ['index.ts', 'routes.ts', 'delivery.json']) {
    if (!pathExists(resolve(directory, file))?.isFile()) {
      throw new Error(`FEATURE_INCOMPLETE: --feature must contain ${file}`);
    }
  }
  const { feature, template, pages, packages } = readJSON(resolve(directory, 'delivery.json')) ?? {};
  if (
    typeof feature !== 'string' ||
    feature.length > 64 ||
    !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(feature) ||
    !Object.hasOwn(FEATURE_TEMPLATES, template)
  ) {
    throw new Error(
      'DELIVERY_INVALID: delivery.json must declare a feature slug and a known template',
    );
  }
  const route = '/' + feature;
  const page = `pages/${template}/Page.vue`;
  if (
    !Array.isArray(pages) ||
    pages.length !== 1 ||
    pages[0]?.route !== route ||
    pages[0]?.file !== page
  ) {
    throw new Error(`DELIVERY_INVALID: expected a single page ${route} at ${page}`);
  }
  const definition = FEATURE_TEMPLATES[template];
  if (
    ![page, `pages/${template}/${definition.mock[0]}`].every((file) =>
      pathExists(resolve(directory, file))?.isFile(),
    )
  ) {
    throw new Error('FEATURE_INCOMPLETE: the declared template page and mock factory are required');
  }
  return { feature, template, route, page, definition, packages };
}

function checkFeaturePackageIdentity(declared, locked) {
  if (!Array.isArray(declared) || declared.length === 0) {
    throw new Error('DELIVERY_INVALID: expected the locked packages in delivery.json');
  }
  for (const recorded of declared) {
    const pkg = locked.find((entry) => entry?.name === recorded?.name);
    if (!pkg) {
      throw new Error(`DELIVERY_INVALID: unknown package in delivery.json: ${recorded?.name}`);
    }
    if (
      recorded?.version !== pkg.version ||
      recorded?.sourceCommit !== pkg.sourceCommit ||
      recorded?.source?.sha256 !== pkg.source.sha256
    ) {
      throw new Error(
        `FEATURE_PACKAGE_LOCK_MISMATCH: ${pkg.name}. Use the Skill whose package lock matches delivery.json.`,
      );
    }
  }
}

function specialize(source, original, replacement) {
  if (!source.includes(original)) throw new Error('HARNESS_CONFIG_CHANGED: ' + original);
  return source.replace(original, () => replacement);
}

function projectViteConfig(source, { route, page, definition }) {
  const config = specialize(
    source,
    'routeChunkReport({ root })',
    `routeChunkReport({
        root,
        routes: [
          {
            route: '${route}',
            file: 'src/feature/${page}',
            business: ${!definition.storage},
          },
        ],
      })`,
  );
  return specialize(
    config,
    "include: ['tests/unit/**/*.test.ts', 'src/templates/**/__tests__/**/*.test.ts']",
    "setupFiles: ['./build/test-storage.ts'],\n      include: ['src/feature/**/__tests__/**/*.test.ts']",
  ).replace(/      alias: \{\n(?:        .*\n)+?      \},\n/, '');
}

function apiBindings(operations) {
  const root = {};
  for (const operation of operations) {
    const parts = operation.split('.');
    const name = parts.pop();
    const scope = parts.reduce((current, part) => (current[part] ??= {}), root);
    scope[name] = null;
  }
  function render(bindings, indent = '') {
    const fields = Object.entries(bindings).map(
      ([name, nested]) =>
        `${indent}  ${name}: ${nested ? render(nested, indent + '  ') : 'unavailable'},`,
    );
    return `{\n${fields.join('\n')}\n${indent}}`;
  }
  return render(root);
}

// Inspect the copied feature only. No user modules are loaded while exporting.
function mockBinding(root, template, definition) {
  const [file, original] = definition.mock;
  const { babelParse } = createRequire(import.meta.url)('./preview-toolchain/compiler-sfc.cjs');
  function body(path) {
    return babelParse(readFileSync(path, 'utf8'), {
      sourceType: 'module', plugins: ['typescript'],
    }).program.body;
  }
  const path = resolve(root, 'pages', template, file);
  const names = new Set();
  for (const node of body(path)) {
    if (node.type !== 'ExportNamedDeclaration' || node.exportKind === 'type') continue;
    const decl = node.declaration;
    if (decl?.type === 'FunctionDeclaration') names.add(decl.id.name);
    for (const variable of decl?.declarations ?? []) names.add(variable.id.name);
    for (const spec of node.specifiers) names.add(spec.exported.name);
  }
  const entry = resolve(root, 'preview-entry/dev-entry.ts');
  const used = [];
  if (pathExists(entry)) {
    for (const node of body(entry)) {
      if (node.type !== 'ImportDeclaration' || node.importKind === 'type') continue;
      const ref = resolve(dirname(entry), node.source.value);
      if (![ref, ref + '.ts', resolve(ref, 'index.ts')].includes(path)) continue;
      for (const spec of node.specifiers)
        if (spec.importKind !== 'type' && names.has(spec.imported?.name))
          used.push(spec.imported.name);
    }
  }
  const candidates = used.length ? used : [...names];
  const factories = candidates.filter(name => /^(create|make).*api$/i.test(name));
  const selected = candidates.length === 1 ? candidates[0]
    : factories.length === 1 ? factories[0] : undefined;
  if (!selected || !/^[A-Za-z_$][\w$]*$/.test(selected))
    throw new Error('MOCK_FACTORY_AMBIGUOUS: import one named mock factory in preview-entry/dev-entry.ts');
  const custom = selected !== original ||
    !body(resolve(root, 'index.ts')).some(node => node.type === 'ExportNamedDeclaration' &&
      node.specifiers.some(spec => spec.exported.name === definition.api));
  return { selected, custom };
}

function devApi({ template, definition }, root, skill) {
  const [mockFile] = definition.mock;
  const { selected: mockFactory, custom } = mockBinding(root, template, definition);
  const statement = `await import('./feature/pages/${template}/${mockFile.replace(/\.ts$/, '')}')`;
  const assignment = `    const { ${mockFactory} } =`;
  // A renamed factory is not the only sign of a changed contract.
  const api = resolve(root, 'pages', template, 'api.ts');
  const original = resolve(skill, 'assets/templates', template, 'api.ts');
  if (custom || !pathExists(api) || !pathExists(original) ||
      readFileSync(api, 'utf8') !== readFileSync(original, 'utf8')) {
    return `import type { createFeatureRoutes } from './feature';

type FeatureApi = Parameters<typeof createFeatureRoutes>[0];

export async function createDevApi(): Promise<FeatureApi> {
  if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS === 'true') {
${assignment}${assignment.length + statement.length + 2 > 100 ? '\n      ' : ' '}${statement};
    return ${mockFactory}();
  }
  throw new Error(
    '请在 src/dev-api.ts 注入真实业务 API，或以 VITE_ENABLE_MOCKS=true 启动本地开发。',
  );
}
`;
  }
  return `import type { ${definition.api} } from './feature';

function unavailable(): never {
  throw new Error(
    '请在 src/dev-api.ts 注入真实业务 API，或以 VITE_ENABLE_MOCKS=true 启动本地开发。',
  );
}

const unconfiguredApi: ${definition.api} = ${apiBindings(definition.operations)};

export async function createDevApi(): Promise<${definition.api}> {
  if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS === 'true') {
${assignment}${assignment.length + statement.length + 2 > 100 ? '\n      ' : ' '}${statement};
    return ${mockFactory}();
  }
  return unconfiguredApi;
}
`;
}

function projectReadme(feature, vendorMode) {
  return `# ${feature} 二次开发工程

使用 Node.js 22.13+ 和 package.json 指定的 pnpm 版本。在工程根目录依次执行以下命令。

\`\`\`sh
pnpm install${vendorMode === 'copy' ? ' --frozen-lockfile' : ''}
VITE_ENABLE_MOCKS=true pnpm dev
pnpm verify
\`\`\`

Windows PowerShell 中，先运行 \`$env:VITE_ENABLE_MOCKS = 'true'\`，再运行 \`pnpm dev\`。
运行验证或生产构建前，清除此环境变量。Vitest 在 test 模式通过 .env.test 显式启用测试 mock。

Lint 错误会使验证失败，已有模板警告仍会显示。格式检查覆盖 starter 文件，
src/feature/ 中的业务源码保持原样，delivery.json 与 DELIVERY.md 的组件清单在导出时更新。

${vendorMode === 'copy' ? '随工程分发时，请保留 vendor/ 和 pnpm-workspace.yaml。' : '当前工程通过相对路径引用原 Skill 的 tarball。请保留两者的相对位置，或使用 copy 模式重新导出以独立分发。'}

## 合入产品

1. 将 \`src/feature/\` 整体复制到产品源码目录。通过该目录的 \`index.ts\` 导入
   \`createFeatureRoutes\`，注入产品实现的 API，把路由记录注册到产品现有 router。
2. 按功能目录的 INTEGRATION.md 配置锁定的组件包和全局样式。若产品宿主提供导航、滚动与页脚，
   对支持该选项的模板传入 \`{ shell: 'host' }\`。
3. 根目录配置以及 \`src/main.ts\`、\`src/router.ts\`、\`src/App.vue\`、
   \`src/dev-api.ts\` 和宿主样式用于运行此 starter。功能内部使用相对导入，可直接接入现有 Vue 3 工程。

本地 mock 由 \`VITE_ENABLE_MOCKS=true\` 显式开启。生产构建会检查实际模块图是否引入 mock。
如需部署此 starter，请在 \`src/dev-api.ts\` 接入真实业务 API。
`;
}

function populateProject({
  stage,
  destination,
  directory,
  harness,
  skill,
  metadata,
  identity,
  vendorMode,
}) {
  const { feature, route, definition, template } = metadata;
  const host = definition.hostShell || template === 'workbench-list';
  const write = (path, value) => writeFileSync(resolve(stage, path), value, { flag: 'wx' });
  const copy = (path, from = resolve(harness, path)) => copyFileSync(from, resolve(stage, path));
  mkdirSync(resolve(stage, 'src'));
  cpSync(directory, resolve(stage, 'src/feature'), {
    recursive: true,
    filter(source) {
      const stat = lstatSync(source);
      if (source !== directory && stat.isDirectory() && excludedDirectories.has(basename(source))) {
        return false;
      }
      if (!stat.isFile() && !stat.isDirectory()) {
        throw new Error('FEATURE_SOURCE_UNSUPPORTED: ' + portable(relative(directory, source)));
      }
      return true;
    },
  });
  syncInventory(resolve(stage, 'src/feature'), requirePublicUi(directory));
  mkdirSync(resolve(stage, 'build'));
  for (const file of [
    'eslint.config.mjs',
    'index.html',
    'pnpm-workspace.yaml',
    '.env.test',
    '.gitignore',
    '.prettierrc.json',
    'src/env.d.ts',
    'src/styles.css',
    'build/mock-guard.mjs',
    'build/route-sizes.mjs',
    'build/route-sizes.d.mts',
  ])
    copy(file);
  if (host) {
    mkdirSync(resolve(stage, 'src/host'));
    copy(
      'src/host/WorkbenchHostShell.vue',
      resolve(skill, 'assets/scaffold/host/WorkbenchHostShell.vue'),
    );
  }

  const pkg = readJSON(resolve(harness, 'package.json'));
  pkg.name = `partner-feature-${feature}-starter`;
  const localScripts = [
    'dev',
    'typecheck',
    'lint',
    'format:check',
    'format',
    'test:unit',
    'build',
    'preview',
  ];
  pkg.scripts = Object.fromEntries(localScripts.map((name) => [name, pkg.scripts[name]]));
  pkg.scripts.lint = pkg.scripts.lint.replace(' --max-warnings 0', '');
  pkg.scripts.verify = ['typecheck', 'lint', 'format:check', 'test:unit', 'build']
    .map((name) => `pnpm run ${name}`)
    .join(' && ');
  delete pkg.devDependencies['@playwright/test'];
  if (vendorMode === 'copy') mkdirSync(resolve(stage, 'vendor'));
  for (const { name, source } of identity.packages) {
    const tarball = resolve(identity.root, source.file);
    const path = vendorMode === 'copy' ? source.file : relative(destination, tarball);
    if (isAbsolute(path))
      throw new Error('VENDOR_RELATIVE_INVALID: --out must be on the Skill volume');
    const specifier = portable(path);
    pkg.dependencies[name] = 'file:' + (specifier.startsWith('../') ? specifier : './' + specifier);
    if (vendorMode === 'copy') copy(source.file, tarball);
  }
  write('package.json', JSON.stringify(pkg, null, 2) + '\n');

  if (vendorMode === 'copy') {
    // The starter shares the harness graph except for Playwright and tarball locations.
    const lock = readFileSync(resolve(harness, 'pnpm-lock.yaml'), 'utf8')
      .replace(/^      '@playwright\/test':\r?\n(?:        [^\n]*\n)+/m, '')
      .replaceAll('specifier: file:../../vendor/', 'specifier: file:./vendor/')
      .replaceAll('file:../../vendor/', 'file:vendor/');
    for (const {source} of identity.packages)
      if (!lock.includes('specifier: file:./' + source.file))
        throw new Error('EXPORT_LOCK_MISMATCH: ' + source.file);
    write('pnpm-lock.yaml', lock);
  }

  const tsconfig = readFileSync(resolve(harness, 'tsconfig.json'), 'utf8')
    .replace(/,\n    "paths": \{[\s\S]*?\n    \}/, '')
    .replace(
      /"include": \[[\s\S]*?\]/,
      '"include": ["src/**/*.ts", "src/**/*.vue", "vite.config.ts"]',
    );
  write('tsconfig.json', tsconfig);
  write('build/test-storage.ts', `import { beforeEach } from 'vitest';

beforeEach(() => {
  // Only the isolated Vitest DOM, never the user's browser.
  window.localStorage.clear();
  window.sessionStorage.clear();
});
`);
  write(
    'vite.config.ts',
    projectViteConfig(readFileSync(resolve(harness, 'vite.config.ts'), 'utf8'), metadata),
  );

  // Preserve the source snapshot, including any existing formatting.
  const ignores = readFileSync(resolve(harness, '.prettierignore'), 'utf8').trimEnd();
  write('.prettierignore', ignores + '\nsrc/feature/\n');

  const motion = resolve(skill, 'scripts/preview/drawer-motion.css');
  const previewMotion = pathExists(motion)?.isFile();
  if (previewMotion) copy('src/drawer-motion.css', motion);
  write(
    'src/main.ts',
    specialize(
      readFileSync(resolve(harness, 'src/main.ts'), 'utf8'),
      "import '@templates/shared/layout.css';\n",
      previewMotion ? "import './drawer-motion.css';\n" : '',
    ).replace('const router = createAppRouter();',
      (pathExists(resolve(directory, 'preview-entry/mountStory.ts'))
        ? `if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS === 'true') {
  (await import('./feature/preview-entry/mountStory')).mountStory();
}

` : '') + 'const router = await createAppRouter();'),
  );
  write(
    'src/App.vue',
    host
      ? `<script setup lang="ts">
import { RouterView } from 'vue-router';
import WorkbenchHostShell from './host/WorkbenchHostShell.vue';
</script>

<template>
  <WorkbenchHostShell${definition.hostShell ? ' wide' : ''}>
    <RouterView />
  </WorkbenchHostShell>
</template>
`
      : `<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>

<template>
  <RouterView />
</template>
`,
  );
  write(
    'src/router.ts',
    `import { createRouter, createWebHistory } from 'vue-router';
import { createFeatureRoutes } from './feature';
import { createDevApi } from './dev-api';

export async function createAppRouter() {
  const api = await createDevApi();
  const featurePath = '${route}';
  const featureRoutes = createFeatureRoutes(api${host ? ", { shell: 'host' }" : ''});
  return createRouter({
    history: createWebHistory(),
    routes: [{ path: '/', redirect: featurePath }, ...featureRoutes],
  });
}
`,
  );
  write('src/dev-api.ts', devApi(metadata, resolve(stage, 'src/feature'), skill));
  write('README.md', projectReadme(feature, vendorMode));
}

export function exportFeatureProject({
  feature,
  out,
  vendorMode = 'copy',
  skillRoot = defaultSkillRoot,
} = {}) {
  if (!feature || !out) throw new Error('Usage: ' + usage);
  if (!['copy', 'relative'].includes(vendorMode)) {
    throw new Error('VENDOR_MODE_INVALID: expected copy or relative');
  }
  const skill = realpathSync(skillRoot);
  const directory = realpathSync(feature);
  if (!statSync(directory).isDirectory()) throw new Error('FEATURE_INVALID: expected a directory');
  const requested = resolve(out);
  const parent = realpathSync(dirname(requested));
  const destination = resolve(parent, basename(requested));
  if ([skill, directory].some((root) => overlaps(root, requested) || overlaps(root, destination))) {
    throw new Error('OUTPUT_OVERLAP: --out must be outside the Skill and feature directories');
  }
  if (pathExists(destination)) throw new Error('OUTPUT_EXISTS: ' + destination);
  const metadata = readFeature(directory);
  const identity = readFeaturePackageIdentity(skill);
  checkFeaturePackageIdentity(metadata.packages, identity.packages);
  if (overlaps(resolve(identity.root, 'vendor'), destination)) {
    throw new Error('OUTPUT_OVERLAP: --out must be outside the locked vendor directory');
  }
  const stage = mkdtempSync(resolve(parent, '.' + basename(destination) + '-staging-'));
  let reservation;
  try {
    populateProject({
      stage,
      destination,
      directory,
      harness: resolve(skill, 'assets/harness'),
      skill,
      metadata,
      identity,
      vendorMode,
    });
    // Reserve the name exclusively. POSIX renames over our empty reservation;
    // Windows rejects replacement directories, including racing new targets.
    mkdirSync(destination);
    reservation = lstatSync(destination);
    if (process.platform === 'win32') {
      rmdirSync(destination);
      reservation = undefined;
    }
    renameSync(stage, destination);
    reservation = undefined;
    return {
      directory: destination,
      feature: metadata.feature,
      template: metadata.template,
      vendorMode,
    };
  } finally {
    if (reservation) {
      const current = pathExists(destination);
      if (current?.ino === reservation.ino && current?.dev === reservation.dev) {
        try {
          rmdirSync(destination);
        } catch {
          // A destination populated by another process must be retained.
        }
      }
    }
    rmSync(stage, { recursive: true, force: true });
  }
}

function main() {
  const { values } = parseArgs({
    options: {
      feature: { type: 'string' },
      out: { type: 'string' },
      'vendor-mode': { type: 'string' },
      json: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) return console.log(usage);
  const result = exportFeatureProject({
    feature: values.feature,
    out: values.out,
    vendorMode: values['vendor-mode'],
  });
  console.log(
    values.json ? JSON.stringify(result, null, 2) : `RESULT: OK\nPROJECT_PATH: ${result.directory}`,
  );
}

if (process.argv[1] && pathExists(process.argv[1]) && realpathSync(process.argv[1]) === script) {
  try {
    main();
  } catch (error) {
    console.error('RESULT: FAIL\nREASON: ' + error.message);
    process.exitCode = 1;
  }
}
