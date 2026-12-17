import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, relative, resolve, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { exportFeatureProject } from '../skills/partner-ui-vue3/scripts/export_project.mjs';
import { createFeature } from '../skills/partner-ui-vue3/scripts/new_feature.mjs';

const repository = fileURLToPath(new URL('..', import.meta.url));
const skill = resolve(repository, 'skills/partner-ui-vue3');
const harness = resolve(skill, 'assets/harness');
const lock = JSON.parse(readFileSync(resolve(repository, 'source.lock.json'), 'utf8'));
const scratch = realpathSync(mkdtempSync(resolve(tmpdir(), 'pui-export-test-')));
test.after(() => rmSync(scratch, { recursive: true, force: true }));

function files(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, resolve(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
}

function snapshot(root) {
  return Object.fromEntries(files(root).map((file) => [file, readFileSync(resolve(root, file))]));
}

const read = (dir, file) => readFileSync(resolve(dir, file), 'utf8');
const json = (dir, file) => JSON.parse(read(dir, file));
const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

for (const template of ['ai-workspace-chat', 'workbench-list']) {
  test(`exports ${template} with a locked dependency set and one host route`, () => {
    const feature = resolve(scratch, template);
    const out = resolve(scratch, template + '-starter');
    const featureName = 'company-' + template;
    createFeature({ name: featureName, template, directory: feature });
    for (const path of ['preview', '.artifacts']) {
      mkdirSync(resolve(feature, path));
      writeFileSync(resolve(feature, path, 'generated.html'), '<p>Generated</p>');
    }
    const before = snapshot(feature);
    assert.deepEqual(exportFeatureProject({ feature, out }), {
      directory: out,
      feature: featureName,
      template,
      vendorMode: 'copy',
    });
    assert.deepEqual(snapshot(feature), before);
    const source = { ...before };
    delete source['preview/generated.html'];
    delete source['.artifacts/generated.html'];
    assert.deepEqual(snapshot(resolve(out, 'src/feature')), source);
    assert.ok(!existsSync(resolve(out, 'node_modules')));

    const pkg = json(out, 'package.json');
    assert.equal(pkg.name, `partner-feature-${featureName}-starter`);
    for (const name of [
      'dev',
      'typecheck',
      'lint',
      'format:check',
      'test:unit',
      'build',
      'verify',
    ]) {
      assert.equal(typeof pkg.scripts[name], 'string');
    }
    for (const { name, tarball, sha256: expected } of lock.packages) {
      assert.equal(pkg.dependencies[name], 'file:./' + tarball);
      assert.equal(sha256(resolve(out, tarball)), expected);
    }
    const frozen = read(out, 'pnpm-lock.yaml');
    assert.ok(frozen.includes('specifier: file:./vendor/'));
    assert.ok(!frozen.includes('file:../../vendor/'));
    assert.equal(read(out, 'pnpm-workspace.yaml'), read(harness, 'pnpm-workspace.yaml'));
    assert.equal(read(out, 'eslint.config.mjs'), read(harness, 'eslint.config.mjs'));
    assert.equal(read(out, 'index.html'), read(harness, 'index.html'));
    assert.equal(read(out, 'src/styles.css'), read(harness, 'src/styles.css'));
    assert.equal(
      read(out, 'src/host/WorkbenchHostShell.vue'),
      read(skill, 'assets/scaffold/host/WorkbenchHostShell.vue'),
    );
    for (const file of [
      'build/mock-guard.mjs',
      'build/route-sizes.mjs',
      'build/route-sizes.d.mts',
    ]) {
      assert.equal(read(out, file), read(harness, file));
    }

    const tsconfig = json(out, 'tsconfig.json');
    for (const option of [
      'strict',
      'noUnusedLocals',
      'noUnusedParameters',
      'noFallthroughCasesInSwitch',
      'noUncheckedIndexedAccess',
    ]) {
      assert.equal(tsconfig.compilerOptions[option], true);
    }
    assert.equal(tsconfig.vueCompilerOptions.strictTemplates, true);
    assert.deepEqual(tsconfig.include, ['src/**/*.ts', 'src/**/*.vue', 'vite.config.ts']);
    const config = read(out, 'vite.config.ts');
    const routeConfig = config.match(/routeChunkReport\(\{\s*root,\s*routes: \[([\s\S]+?)\]/)?.[1];
    assert.ok(routeConfig);
    assert.equal((routeConfig.match(/\broute:/g) ?? []).length, 1);
    assert.ok(routeConfig.includes(`route: '/${featureName}'`));
    assert.ok(routeConfig.includes(`file: 'src/feature/pages/${template}/Page.vue'`));
    assert.ok(routeConfig.includes(`business: ${template === 'workbench-list'}`));
    assert.ok(config.includes("include: ['src/feature/**/__tests__/**/*.test.ts']"));
    assert.match(read(out, 'src/router.ts'), /createFeatureRoutes\(api, \{ shell: 'host' \}\)/);
    assert.match(read(out, 'src/App.vue'), /<WorkbenchHostShell[\s>]/);
    assert.match(read(out, 'src/dev-api.ts'), /import\.meta\.env\.VITE_ENABLE_MOCKS === 'true'/);
    assert.deepEqual(
      [...read(out, 'src/main.ts').matchAll(/^import '(.+\.css)'/gm)].map(([, value]) => value),
      [
        '@workbench/ui-vue3/styles.css',
        '@opentiny/tiny-robot/dist/style.css',
        'huawei-partner-ai-ui/styles.css',
        './styles.css',
        './drawer-motion.css',
      ],
    );
    for (const command of ['pnpm install', 'VITE_ENABLE_MOCKS=true pnpm dev', 'pnpm verify']) {
      assert.ok(read(out, 'README.md').includes(command));
    }
    for (const file of files(out).filter((file) => !file.endsWith('.tgz'))) {
      const body = read(out, file);
      assert.ok(!body.includes(scratch) && !body.includes(repository), file);
      assert.doesNotMatch(body, /(?:\/Users\/[^/\s]+\/|[A-Z]:\\Users\\)/i, file);
    }

    const beforeRetry = readdirSync(scratch).sort();
    assert.throws(() => exportFeatureProject({ feature, out }), /OUTPUT_EXISTS/);
    assert.deepEqual(readdirSync(scratch).sort(), beforeRetry);
    assert.deepEqual(snapshot(feature), before);
  });
}

test('relative mode runs from an isolated Skill and needs no local installation', () => {
  const standalone = resolve(scratch, 'isolated-skill');
  mkdirSync(resolve(standalone, 'scripts'), { recursive: true });
  for (const asset of [
    'references/icons.json', 'scripts/check_vue.mjs', 'scripts/tooling.mjs', 'scripts/preview-toolchain/typescript.cjs',
    'scripts/preview/component-inventory.mjs',
    'scripts/preview-toolchain/compiler-sfc.cjs',
    'references/component-contracts.json',
  ])
    cpSync(resolve(skill, asset), resolve(standalone, asset));
  for (const file of ['export_project.mjs', 'new_feature.mjs']) {
    cpSync(resolve(skill, 'scripts', file), resolve(standalone, 'scripts', file));
  }
  for (const file of ['assets/harness', 'assets/scaffold/host']) {
    mkdirSync(dirname(resolve(standalone, file)), { recursive: true });
    cpSync(resolve(skill, file), resolve(standalone, file), { recursive: true });
  }
  cpSync(resolve(repository, 'source.lock.json'), resolve(standalone, 'source.lock.json'));
  mkdirSync(resolve(standalone, 'vendor'));
  for (const { tarball } of lock.packages)
    cpSync(resolve(repository, tarball), resolve(standalone, tarball));

  const feature = resolve(scratch, 'local-list');
  const out = resolve(scratch, 'relative-starter');
  createFeature({ name: 'local-list', template: 'workbench-list', directory: feature });
  const result = spawnSync(
    process.execPath,
    [
      resolve(standalone, 'scripts/export_project.mjs'),
      '--feature',
      feature,
      '--out',
      out,
      '--vendor-mode',
      'relative',
      '--json',
    ],
    { cwd: scratch, encoding: 'utf8', env: { ...process.env, PATH: '', NODE_PATH: '' } },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).vendorMode, 'relative');
  assert.ok(!existsSync(resolve(out, 'vendor')));
  for (const { name, tarball } of lock.packages) {
    assert.equal(json(out, 'package.json').dependencies[name], 'file:../isolated-skill/' + tarball);
  }
});

test('rejects incomplete or overlapping inputs and removes a failed staging directory', () => {
  const feature = resolve(scratch, 'incomplete');
  mkdirSync(feature);
  for (const file of ['index.ts', 'routes.ts']) writeFileSync(resolve(feature, file), '');
  const out = resolve(scratch, 'unpublished');
  assert.throws(() => exportFeatureProject({ feature, out }), /FEATURE_INCOMPLETE.*delivery.json/);
  assert.throws(
    () => exportFeatureProject({ feature, out: resolve(feature, 'project') }),
    /OUTPUT_OVERLAP/,
  );
  assert.throws(
    () => exportFeatureProject({ feature, out: resolve(skill, 'project') }),
    /OUTPUT_OVERLAP/,
  );
  assert.ok(!existsSync(out));

  const input = resolve(scratch, 'unsafe-input');
  createFeature({ name: 'unsafe-input', template: 'blank', directory: input });
  symlinkSync(
    feature,
    resolve(input, 'linked-source'),
    process.platform === 'win32' ? 'junction' : 'dir',
  );
  const before = readdirSync(scratch).sort();
  assert.throws(() => exportFeatureProject({ feature: input, out }), /FEATURE_SOURCE_UNSUPPORTED/);
  assert.deepEqual(readdirSync(scratch).sort(), before);
});

test('refuses to export a feature against a different package identity', () => {
  const feature = resolve(scratch, 'older-lock');
  createFeature({ name: 'older-lock', template: 'workbench-list', directory: feature });
  const delivery = json(feature, 'delivery.json');
  delivery.packages[0].source.sha256 = '0'.repeat(64);
  writeFileSync(resolve(feature, 'delivery.json'), JSON.stringify(delivery));
  const before = snapshot(feature);
  const entries = readdirSync(scratch).sort();
  for (const vendorMode of ['copy', 'relative']) {
    assert.throws(
      () => exportFeatureProject({ feature, out: resolve(scratch, 'mixed-lock'), vendorMode }),
      /FEATURE_PACKAGE_LOCK_MISMATCH/,
    );
  }
  assert.deepEqual(readdirSync(scratch).sort(), entries);
  assert.deepEqual(snapshot(feature), before);
});

test('export inventories reachable components from the edited page and preserves handoff notes', () => {
  const feature = resolve(scratch, 'edited');
  createFeature({ name: 'edited', template: 'blank', directory: feature });
  const page = resolve(feature, 'pages/blank/Page.vue');
  const save = (path, text) => writeFileSync(resolve(feature, path), text);
  mkdirSync(resolve(feature, 'components'));
  save(
    page,
    `<script setup lang="ts">
    import { WorkbenchButton as SubmitButton, WorkbenchFooter, type WorkbenchAlert } from '@workbench/ui-vue3';
    import { defineAsyncComponent } from 'vue';
    import { Card } from '../../components';
    import Unused from '../../components/Unused.vue';
    const Panel = defineAsyncComponent(() => import('huawei-partner-ai-ui').then(m => m.ChatPanel));
    const Removed = defineAsyncComponent(() => import('huawei-partner-ai-ui').then(m => m.WorkspaceSmartCard));
    // import { WorkbenchBreadcrumb } from '@workbench/ui-vue3';
    </script><template><Card/><submit-button/><Panel/></template>`,
  );
  save(
    'components/index.ts',
    `export { default as Card } from './Card.vue';
    export { default as Unused } from './Unused.vue';`,
  );
  save('components/Unused.vue', '<template>not mounted</template>');
  save(
    'components/Card.vue',
    `<script setup>
    import { defineAsyncComponent } from 'vue';
    const Info = defineAsyncComponent(() => import('./Info.vue'));
    </script><template><Info/></template>`,
  );
  save(
    'components/Info.vue',
    `<script setup>
    import * as Portal from 'huawei-partner-portal-ui';
    import { WorkbenchButton } from '@workbench/ui-vue3';
    </script><template><Portal.PortalFloor/><WorkbenchButton/></template>`,
  );
  const original = json(feature, 'delivery.json');
  original.customComponents = [
    {
      name: 'Card',
      file: 'components/Card.vue',
      reason: '业务组合',
      suggestedPackageComponent: 'WorkbenchCard',
    },
    { name: 'Gone', file: 'components/Gone.vue' },
  ];
  original.checks[0].result = 'pass';
  save('delivery.json', JSON.stringify(original));
  save('DELIVERY.md', '# 人工交接记录\n');
  const before = snapshot(feature);
  const out = resolve(scratch, 'edited-project');
  exportFeatureProject({ feature, out });
  assert.deepEqual(snapshot(feature), before);
  const dir = resolve(out, 'src/feature');
  const manifest = json(dir, 'delivery.json');
  assert.deepEqual(manifest.pages[0].components, ['ChatPanel', 'PortalFloor', 'WorkbenchButton']);
  assert.deepEqual(
    manifest.pages[0].componentPackages,
    Object.fromEntries(lock.packages.map(({ name, version }) => [name, version])),
  );
  assert.deepEqual(
    manifest.customComponents.map((c) => c.file),
    ['components/Card.vue', 'components/Info.vue'],
  );
  assert.deepEqual(manifest.customComponents[0], original.customComponents[0]);
  for (const key of ['api', 'requirements', 'checks', 'packages', 'skeleton'])
    assert.deepEqual(manifest[key], original[key]);
  const doc = read(dir, 'DELIVERY.md');
  assert.match(doc, /人工交接记录/);
  assert.match(doc, /components\/Info.vue/);
  assert.doesNotMatch(doc, /WorkbenchFooter|Gone.vue|Unused.vue/);
  // Keep old files on disk to prove the second export follows usage, not file presence.
  save(
    page,
    `<script setup>import {WorkbenchAlert} from '@workbench/ui-vue3'</script><template><WorkbenchAlert/></template>`,
  );
  const next = resolve(scratch, 'replaced-project');
  exportFeatureProject({ feature, out: next });
  const replaced = json(next, 'src/feature/delivery.json');
  assert.deepEqual(replaced.customComponents, []);
  assert.deepEqual(replaced.pages[0].components, ['WorkbenchAlert']);
  assert.deepEqual(Object.keys(replaced.pages[0].componentPackages), ['@workbench/ui-vue3']);
});

test('renamed feature exports use the preview factory and router API, with isolated test storage', () => {
  const feature = resolve(scratch, 'changed-contract');
  const out = resolve(scratch, 'changed-starter');
  createFeature({ name: 'changed', template: 'workbench-multipage', directory: feature });
  for (const file of files(feature).filter(file => file.endsWith('.ts'))) {
    const source = read(feature, file).replaceAll('MultipageWorkspaceApi', 'ClaimsApi')
      .replaceAll('createMultipageMockApi', 'createClaimsMockApi');
    writeFileSync(resolve(feature, file), source);
  }
  exportFeatureProject({ feature, out });
  const adapter = read(out, 'src/dev-api.ts');
  assert.match(adapter, /createClaimsMockApi\(\)/);
  assert.match(adapter, /Parameters<typeof createFeatureRoutes>/);
  assert.doesNotMatch(adapter, /MultipageWorkspaceApi|createMultipageMockApi/);
  assert.match(read(out, 'vite.config.ts'), /setupFiles: .*test-storage/);
  assert.match(read(out, 'build/test-storage.ts'), /beforeEach/);
  assert.ok(read(out, 'src/main.ts').includes("import './drawer-motion.css';"));
  assert.doesNotMatch(read(out, 'src/main.ts'), /mountStory/);
});

test('changing a contract while keeping the same factory does not emit stale API operations', () => {
  for (const template of ['workbench-multipage', 'ai-workspace-chat']) {
    const feature = resolve(scratch, 'contract-'+template);
    createFeature({name:'changed',template,directory:feature});
    const path=resolve(feature,'pages',template,'api.ts');
    writeFileSync(path,readFileSync(path,'utf8').replace('loadMetrics(', 'loadBalances(').replace('executeAction(', 'saveDraft('));
    const out=feature+'-export';
    exportFeatureProject({feature,out});
    const text=read(out,'src/dev-api.ts');
    assert.match(text,/Parameters<typeof createFeatureRoutes>/);
    assert.doesNotMatch(text,/unconfiguredApi|loadMetrics:|executeAction:/);
    assert.match(text,/import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS/);
  }
});
