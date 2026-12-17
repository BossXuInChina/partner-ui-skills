import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, relative, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import {
  loadPreviewDevelopmentTools,
  validatePreviewRuntimeSplit,
  vue3PreviewAssets,
} from '../build/vue3-preview-assets.mjs';
import { buildOfflinePreview } from '../skills/partner-ui-vue3/scripts/preview_sfc.mjs';
import {
  createFeature,
  FEATURE_TEMPLATES,
} from '../skills/partner-ui-vue3/scripts/new_feature.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const skill = resolve(root, 'skills/partner-ui-vue3');
const cli = 'scripts/preview_sfc.mjs';
const htmlName = 'index.partner-vue3.html';
const folders = new Map();
const scratch = mkdtempSync(resolve(tmpdir(), 'vue3-preview-test-'));

const put = (base, file, contents) => {
  const path = resolve(base, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
};
const run = (base, args) =>
  spawnSync(process.execPath, [resolve(base, cli), ...args], {
    encoding: 'utf8',
    cwd: scratch,
    env: { ...process.env, PATH: base === skill ? process.env.PATH : '', NODE_PATH: '' },
    timeout: 30_000,
  });

let tools;
test.before(async () => {
  tools = await loadPreviewDevelopmentTools(root);
});
test.after(() => rmSync(scratch, { recursive: true, force: true }));

test('compiles every generated feature without changing its source', async () => {
  for (const template of Object.keys(FEATURE_TEMPLATES)) {
    const directory = resolve(scratch, template);
    createFeature({ name: template, template, directory });
    const page = resolve(directory, 'pages', template, 'Page.vue');
    const original = readFileSync(page);
    const result = await buildOfflinePreview({ directory, tools });
    const manifest = JSON.parse(readFileSync(resolve(directory, 'delivery.json'), 'utf8'));
    assert.equal(result.entry, manifest.previewEntry ?? 'index.ts');
    assert.ok(result.files >= 7, template);
    assert.equal(result.htmlPath, resolve(realpathSync(directory), 'preview', htmlName));
    const output = dirname(result.htmlPath);
    const data = readFileSync(resolve(output, 'preview-data.js'), 'utf8');
    assert.match(data, /data-vue-source/);
    assert.match(data, /data-vue-component/);
    assert.ok(data.includes(`pages/${template}/Page.vue:`));
    assert.ok(existsSync(resolve(output, 'preview-data.css')));
    assert.ok(existsSync(resolve(output, 'runtime/partner-ui-vue3-runtime.js')));
    assert.ok(existsSync(resolve(output, 'runtime/vue-runtime.js')));
    assert.ok(existsSync(resolve(output, 'runtime/partner-ui-vue3-runtime.css')));
    assert.deepEqual(readFileSync(page), original);
    assert.doesNotMatch(readFileSync(page, 'utf8'), /data-vue-source|data-vue-component/);
    folders.set(template, directory);
  }
});

function standalone() {
  const directory = resolve(scratch, 'standalone 项目');
  put(
    directory,
    'src/main.ts',
    `import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import './styles.css';
const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: () => import('./Panel.vue') }, { path: '/next', component: () => import('./Next.vue') }],
});
const app = createApp(App);
app.use(router);
await router.isReady();
app.mount('#app');
`,
  );
  put(
    directory,
    'src/App.vue',
    '<template><main><RouterLink to="/next">Next route</RouterLink><RouterView/></main></template>',
  );
  put(directory, 'src/Next.vue', '<template><h1>Next page</h1></template>');
  put(directory, 'src/scaffold/count.ts', 'export const initial: number = 2;');
  put(directory, 'src/templates/count.js', 'export const increment = 3;');
  put(directory, 'src/props.ts', 'export interface PanelProps { label?: string }');
  put(directory, 'src/copy.json', JSON.stringify({ label: '初始 </script><x> & 文本' }));
  put(
    directory,
    'src/probe.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>',
  );
  put(
    directory,
    'src/styles.css',
    'main { background-image: url(./probe.svg); } main::after { content: "</style><script>"; }',
  );
  put(
    directory,
    'src/Panel.vue',
    `<script setup lang="ts">
import { ref } from 'vue';
import { WorkbenchButton } from '@workbench/ui-vue3';
import '@workbench/ui-vue3/styles.css';
import DOMPurify from 'dompurify';
import MarkdownIt from 'markdown-it';
import { initial } from '@scaffold/count';
import { increment } from '@templates/count';
import type { PanelProps } from './props';
import copy from './copy.json';
defineOptions({ name: 'StandalonePanel' });
const props = withDefaults(defineProps<PanelProps>(), { label: 'Typed props' });
const count = ref<number>(initial);
const rendered = DOMPurify.sanitize(new MarkdownIt().render('**净化 Markdown**'));
</script>
<template>
  <section class="probe">
    <p>{{ copy.label }} · {{ props.label }}</p>
    <WorkbenchButton @click="count += increment">Count {{ count }}</WorkbenchButton>
    <div v-html="rendered"></div>
    <img src="./probe.svg" alt="Local image">
  </section>
</template>
<style scoped>
.probe { color: rgb(18, 52, 86); }
</style>
`,
  );
  return directory;
}

test('single HTML restores script and style bytes, compiles typed props, and can omit source tags', async () => {
  const directory = standalone();
  for (const tags of [true, false]) {
    const output = resolve(scratch, tags ? 'single' : 'no-tags');
    const result = await buildOfflinePreview({ directory, out: output, single: true, tags, tools });
    assert.equal(result.entry, 'src/main.ts');
    assert.deepEqual(readdirSync(output), [htmlName]);
    const html = readFileSync(result.htmlPath, 'utf8');
    assert.doesNotMatch(html, /<script src=|<link rel="stylesheet"/);
  }
});

test('a rebuild preserves existing user files when output would collide', async () => {
  const directory = resolve(scratch, 'collision');
  const filename = 'preview-data.js';
  const original = 'export const original = true;';
  put(directory, 'App.vue', '<template><div>Preview</div></template>');
  put(directory, filename, original);
  await assert.rejects(buildOfflinePreview({ directory, out: directory, tools }), /OUTPUT_EXISTS/);
  assert.equal(readFileSync(resolve(directory, filename), 'utf8'), original);
  assert.ok(!existsSync(resolve(directory, htmlName)));
  await buildOfflinePreview({ directory, tools });
  await buildOfflinePreview({ directory, tools });
});

test('CLI aggregates SFC syntax and unresolved imports in reachable modules', () => {
  const directory = resolve(scratch, 'broken');
  put(
    directory,
    'main.ts',
    `import Broken from './Broken.vue';
import { MissingWorkbenchExport } from '@workbench/ui-vue3';
import './not-found';
import './dynamic';
console.log(Broken, MissingWorkbenchExport);
`,
  );
  put(directory, 'dynamic.ts', 'const path = "./child.vue"; void import(path);');
  put(directory, 'Broken.vue', '<template><div></template>');
  const output = run(skill, ['--dir', directory]);
  assert.equal(output.status, 1, output.stderr);
  assert.match(output.stdout, /^RESULT: FAIL/);
  assert.match(output.stdout, /ERROR: Broken\.vue:1:/);
  assert.match(output.stdout, /ERROR: main\.ts:3:.*not-found/);
  assert.match(output.stdout, /ERROR: dynamic\.ts:1:.*literal/);
  assert.doesNotMatch(output.stdout, /HTML_PATH/);
  assert.ok(!existsSync(resolve(directory, 'preview')));
  put(directory, 'Broken.vue', '<template><div/></template>');
  put(directory, 'not-found.ts', 'export {};');
  put(directory, 'dynamic.ts', 'export {};');
  const named = run(skill, ['--dir', directory]);
  assert.equal(named.status, 1);
  assert.match(named.stdout, /ERROR: main\.ts:2:.*MissingWorkbenchExport/);
});

test('packaged CLI uses only Node and its shipped assets to create an interactive single-file AI preview', async (t) => {
  const packaged = resolve(scratch, 'portable skill');
  cpSync(resolve(skill, 'scripts/preview'), resolve(packaged, 'scripts/preview'), {
    recursive: true,
  });
  cpSync(
    resolve(skill, 'references/component-contracts.json'),
    resolve(packaged, 'references/component-contracts.json'),
  );
  cpSync(resolve(skill, cli), resolve(packaged, cli));
  cpSync(resolve(skill, 'scripts/check_vue.mjs'), resolve(packaged, 'scripts/check_vue.mjs'));
  cpSync(resolve(skill, 'scripts/tooling.mjs'), resolve(packaged, 'scripts/tooling.mjs'));
  mkdirSync(resolve(packaged, 'references'), { recursive: true });
  cpSync(resolve(skill, 'references/icons.json'), resolve(packaged, 'references/icons.json'));
  const lock = JSON.parse(readFileSync(resolve(root, 'source.lock.json'), 'utf8'));
  const generated = new Map();
  const prefix = 'skills/partner-ui-pages/';
  for (const file of [
    'scripts/toolchain/typescript.cjs',
    'scripts/component-toolchain/esbuild/lib/main.js',
    'scripts/component-toolchain/esbuild/bin/esbuild',
    'scripts/component-toolchain/esbuild/wasm_exec.js',
    'scripts/component-toolchain/esbuild/wasm_exec_node.js',
    'scripts/component-toolchain/esbuild/esbuild.wasm',
    'scripts/component-toolchain/esbuild/package.json',
  ])
    generated.set(prefix + file, readFileSync(resolve(root, prefix + file)));
  for (const [path, contents] of await vue3PreviewAssets(root, lock, generated))
    put(packaged, path, contents);
  for (const file of [
    'typescript-lib/lib.d.ts',
    'typescript-lib/lib.es2022.d.ts',
    'typescript-lib/lib.dom.d.ts',
    'typescript-lib/lib.decorators.d.ts',
    'csstype/index.d.ts',
    'csstype/package.json',
  ])
    assert.ok(existsSync(resolve(packaged, 'scripts/preview-toolchain/declarations', file)), file);
  const notices = readFileSync(resolve(packaged, 'assets/preview-runtime/NOTICES.txt'), 'utf8');
  for (const name of ['vue', '@vue/runtime-dom', '@vue/runtime-core', 'huawei-partner-ai-ui'])
    assert.ok(notices.includes('\n' + name + '@') || notices.startsWith(name + '@'), name);
  const directory = folders.get('ai-chat');
  const check = spawnSync(
    process.execPath,
    [resolve(packaged, 'scripts/check_vue.mjs'), directory],
    {
      encoding: 'utf8',
      cwd: scratch,
      env: { ...process.env, PATH: '', NODE_PATH: '' },
      timeout: 30_000,
    },
  );
  assert.equal(check.status, 0, check.stdout + check.stderr);
  assert.match(check.stdout, /0 error\(s\)/);
  const output = resolve(scratch, 'portable-output');
  const result = run(packaged, ['--dir', directory, '--out', output, '--single']);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /^RESULT: OK\nHTML_PATH: /);
  assert.match(result.stdout, /\nFILES: \d+\nENTRY: (?:preview-entry\/dev-entry|index)\.ts/);
  assert.deepEqual(readdirSync(output), [htmlName]);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  await filePage(browser, resolve(output, htmlName), async (page) => {
    await visible(page.locator('.partner-ai').first());
    await visible(page.locator('[data-vue-component="AiChatPage"]').first());
    await page.getByRole('button', { name: '各区域销售额排名' }).click();
    await visible(page.getByText('10 月各区域销售额如下，华东同比增长最快：'));
  });
});

async function visible(locator) {
  await locator.waitFor({ state: 'visible', timeout: 8_000 });
  const box = await locator.boundingBox();
  assert.ok(box?.width > 0 && box.height > 0, locator.toString());
}

async function filePage(browser, file, check, { failing = false, query = '' } = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  const remote = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('requestfailed', (request) =>
    errors.push(request.url() + ' ' + request.failure()?.errorText),
  );
  await page.route(/^https?:/, (route) => {
    remote.push(route.request().url());
    return route.abort();
  });
  try {
    await page.goto(pathToFileURL(file).href + query);
    await check(page);
    assert.deepEqual(remote, []);
    if (!failing) {
      assert.deepEqual(errors, []);
      assert.equal(await page.locator('#pui-boot-error').isVisible(), false);
    }
  } finally {
    await page.close();
  }
}

test('Chromium file:// renders generated routes and runs real Workbench and AI interactions', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const interactions = {
    blank: async (page) => {
      await page.getByRole('button', { name: '主要操作' }).click();
      await visible(page.getByText('已点击 1 次', { exact: true }));
    },
    'workbench-list': async (page) => {
      await visible(page.getByRole('table', { name: '协议列表' }));
      await page.getByRole('button', { name: '新建协议' }).click();
      await visible(page.getByRole('dialog', { name: '新建协议' }));
    },
    'workbench-detail': async (page) => {
      await page.getByRole('tab', { name: '协议附件' }).click();
      await visible(page.getByText('华东区分销框架协议-V3.pdf'));
    },
    'workbench-dashboard': async (page) => {
      const chart = page.locator('.wb-chart');
      await visible(chart);
      assert.equal(await chart.locator('.wb-chart__bar').count(), 6);
      await visible(chart.locator('.wb-chart__line').first());
      const toggle = page.getByRole('radio', { name: '近12个月' });
      await visible(toggle);
      await toggle.click();
      assert.equal(await toggle.getAttribute('aria-checked'), 'true');
      await chart.locator('.wb-chart__bar').nth(11).waitFor();
      assert.equal(await chart.locator('.wb-chart__bar').count(), 12);
    },
    'ai-chat': async (page) => {
      await visible(page.locator('.partner-ai').first());
      await page.getByRole('button', { name: '各区域销售额排名' }).click();
      await visible(page.getByText('10 月各区域销售额如下，华东同比增长最快：'));
    },
    'ai-assistant-workspace': async (page) => {
      await visible(page.locator('.partner-ai').first());
      await page.getByRole('radio', { name: '30 天内' }).click();
      await visible(page.getByText('即将到期（1）', { exact: true }));
      await page.getByRole('button', { name: '问问 AI' }).click();
      await visible(page.getByText('确认负责人在岗，避免审批卡点。'));
      await visible(page.getByText('这份协议需要关注三点：'));
    },
  };
  if (folders.has('ai-workspace-chat')) {
    interactions['ai-workspace-chat'] = async (page) => {
      await page.getByRole('radio', { name: '待跟进', exact: true }).click();
      await visible(page.getByRole('heading', { name: '经营事项（2）' }));
      await page.getByRole('button', { name: '问问 AI', exact: true }).first().click();
      await visible(page.getByText('可以先从这些经营事项入手：'));
    };
  }
  for (const [template, check] of Object.entries(interactions)) {
    await t.test(template, async () => {
      const file = resolve(folders.get(template), 'preview', htmlName);
      await filePage(browser, file, async (page) => {
        await visible(page.locator('.wb-button').first());
        const tagged = page
          .locator(`[data-vue-source^="pages/${template}/"][data-vue-component]`)
          .first();
        await visible(tagged);
        assert.match(await tagged.getAttribute('data-vue-source'), /\.vue:\d+$/);
        assert.match(page.url(), new RegExp(`#/${template}$`));
        await check(page);
        assert.deepEqual(await page.evaluate(() => globalThis.__puiPreviewDiagnostics), []);
      });
    });
  }
});

test('Chromium opens a lone single file, preserves scoped CSS, and switches hash routes', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  for (const output of ['single', 'no-tags']) {
    await filePage(browser, resolve(scratch, output, htmlName), async (page) => {
      const panel = page.locator('section.probe');
      await visible(panel);
      assert.equal(
        await panel.getAttribute('data-vue-component'),
        output === 'single' ? 'StandalonePanel' : null,
      );
      assert.equal(
        await panel.getAttribute('data-vue-source'),
        output === 'single' ? 'src/Panel.vue:17' : null,
      );
      assert.equal(
        await panel.evaluate((element) => getComputedStyle(element).color),
        'rgb(18, 52, 86)',
      );
      assert.match(
        await page
          .locator('main')
          .evaluate((element) => getComputedStyle(element, '::after').content),
        /<\/style><script>/,
      );
      assert.match(await panel.innerText(), /初始 <\/script><x> & 文本 · Typed props/);
      await visible(panel.locator('strong').getByText('净化 Markdown'));
      assert.ok(
        await panel
          .getByAltText('Local image')
          .evaluate((image) => image.complete && image.naturalWidth === 8),
      );
      assert.match(
        await page.locator('main').evaluate((element) => getComputedStyle(element).backgroundImage),
        /data:image\/svg\+xml/,
      );
      const count = page.getByRole('button', { name: 'Count 2' });
      assert.equal(
        await count.getAttribute('data-vue-source'),
        output === 'single' ? 'src/Panel.vue:19' : null,
      );
      await count.click();
      await visible(page.getByRole('button', { name: 'Count 5' }));
      await page.getByRole('link', { name: 'Next route' }).click();
      await visible(page.getByRole('heading', { name: 'Next page' }));
      assert.match(page.url(), /#\/next$/);
      await page.reload();
      await visible(page.getByRole('heading', { name: 'Next page' }));
    });
  }
});

test('boot overlay ignores ResizeObserver notices and reports an unhandled rejection', async (t) => {
  const directory = resolve(scratch, 'failure');
  put(
    directory,
    'boot.js',
    `window.dispatchEvent(new ErrorEvent('error', {
    message: 'ResizeObserver loop completed with undelivered notifications.',
  }));
  document.getElementById('app').innerHTML = '<button>Trigger failure</button>';
  document.querySelector('button').onclick = () => {
    void Promise.reject(new Error('Preview rejection'));
  };`,
  );
  const result = await buildOfflinePreview({ directory, entry: 'boot.js', tools });
  const browser = await chromium.launch();
  t.after(() => browser.close());
  await filePage(
    browser,
    result.htmlPath,
    async (page) => {
      const button = page.getByRole('button', { name: 'Trigger failure' });
      await visible(button);
      assert.equal(await page.locator('#pui-boot-error').isVisible(), false);
      await button.click();
      const error = page.getByRole('alert');
      await visible(error);
      assert.match(await error.innerText(), /Preview rejection/);
    },
    { failing: true },
  );
});

test('both Vue runtimes export the real API and the component bundle contains no Vue implementation', async () => {
  const runtime = tools.runtime;
  const expected = [...runtime.manifest.modules.vue].sort();
  for (const source of [runtime.vueDev, runtime.vueProd]) {
    assert.deepEqual(Object.keys(runInNewContext(source + '\n;__PUIVue3Vue')).sort(), expected);
  }
  assert.ok(Object.hasOwn(runtime.metafile.inputs, 'pui-vue:vue'));
  assert.doesNotThrow(() => validatePreviewRuntimeSplit(runtime));
  assert.throws(
    () =>
      validatePreviewRuntimeSplit({
        ...runtime,
        metafile: { inputs: { 'node_modules/.pnpm/vue/node_modules/@vue/reactivity/core.js': {} } },
      }),
    /PREVIEW_DUPLICATE_VUE/,
  );
  assert.throws(
    () =>
      validatePreviewRuntimeSplit({
        ...runtime,
        vueProd: runtime.vueProd + '\n__PUIVue3Vue.extra = 1;',
      }),
    /PREVIEW_VUE_EXPORT_MISMATCH/,
  );
  const directory = resolve(scratch, 'misspelled-export');
  put(directory, 'main.ts', "import { NotExist } from 'vue'; console.log(NotExist);");
  await assert.rejects(buildOfflinePreview({ directory, tools }), /No matching export.*NotExist/);
});

test('declared preview entry takes precedence and export-only indexes fail with a remedy', async () => {
  const directory = resolve(scratch, 'manifest-entry');
  put(directory, 'index.ts', 'export const x = 1;');
  await assert.rejects(
    buildOfflinePreview({ directory, tools }),
    /ENTRY_EXPORT_ONLY: index.ts .*pass --entry/,
  );
  put(directory, 'main.ts', 'document.body.dataset.ready = "yes"');
  put(directory, 'delivery.json', JSON.stringify({ previewEntry: 'preview-entry/dev-entry.ts' }));
  await assert.rejects(
    buildOfflinePreview({ directory, tools }),
    /PREVIEW_ENTRY_MISSING: preview-entry\/dev-entry.ts/,
  );
  const explicit = await buildOfflinePreview({ directory, tools, entry: 'main.ts' });
  assert.equal(explicit.entry, 'main.ts');
  put(directory, 'preview-entry/dev-entry.ts', 'document.body.dataset.entry = "declared";');
  const declared = await buildOfflinePreview({ directory, tools });
  assert.equal(declared.entry, 'preview-entry/dev-entry.ts');
  for (const path of ['../outside.js', resolve(directory, 'main.ts'), 'delivery.json']) {
    put(directory, 'delivery.json', JSON.stringify({ previewEntry: path }));
    await assert.rejects(buildOfflinePreview({ directory, tools }), /ENTRY_INVALID/);
  }
});

test('SFC diagnostics use the original template, script and script setup coordinates', async () => {
  const directory = resolve(scratch, 'source-diagnostics');
  put(
    directory,
    'App.vue',
    [
      '<template>',
      '  <section>',
      '    <p><div/></p>',
      '  </section>',
      '</template>',
      '<script lang="ts">export const late = () => import(variable);</script>',
      '<script setup lang="ts">',
      'const other = () => import(path);',
      '</script>',
    ].join('\n'),
  );
  await assert.rejects(buildOfflinePreview({ directory, tools }), (cause) => {
    const locations = cause.errors
      .filter((error) => error.text.includes('literal'))
      .map(({ location }) => [location.file, location.line, location.column + 1]);
    assert.deepEqual(locations, [
      ['App.vue', 6, 45],
      ['App.vue', 8, 21],
    ]);
    return true;
  });
  put(
    directory,
    'App.vue',
    '<!-- header -->\n<template>\n  <section>\n    <p><div/></p>\n  </section>\n</template>',
  );
  const result = run(skill, ['--dir', directory]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /WARN: App\.vue:4:8: <div> cannot be child/);
});

test('debug warnings, runtime errors and build flags follow the selected mode for a custom entry', async (t) => {
  const directory = resolve(scratch, 'vue-warning');
  put(
    directory,
    'start.ts',
    `import { createApp } from 'vue';
import App from './App.vue';
document.body.dataset.env = JSON.stringify([import.meta.env.DEV, import.meta.env.PROD, import.meta.env.MODE, process.env.NODE_ENV]);
createApp(App).mount('#app');`,
  );
  put(
    directory,
    'App.vue',
    `<script setup>
import { WorkbenchButton } from '@workbench/ui-vue3';
function fail() { throw new Error('Vue click failed') }
</script>
<template><main><UnknownWidget/><WorkbenchButton @click="fail">Trigger Vue error</WorkbenchButton></main></template>`,
  );
  const browser = await chromium.launch();
  t.after(() => browser.close());
  for (const [single, mode] of [
    [false, undefined],
    [true, undefined],
    [false, 'share'],
    [true, 'debug'],
  ]) {
    const debug = mode ? mode === 'debug' : !single;
    const result = await buildOfflinePreview({
      directory,
      entry: 'start.ts',
      tools,
      single,
      mode,
      out: resolve(directory, (single ? 'single-' : 'multi-') + (mode ?? 'default')),
    });
    for (const query of debug ? ['', '?pui-diag=off'] : ['']) {
      await filePage(
        browser,
        result.htmlPath,
        async (page) => {
          const button = page.getByRole('button', { name: 'Trigger Vue error' });
          await visible(button);
          const warnings = await page.evaluate(() => globalThis.__puiPreviewDiagnostics);
          assert.equal(
            warnings.some(({ msg, trace }) => msg.includes('UnknownWidget') && Boolean(trace)),
            debug,
          );
          const badge = page.locator('#pui-diag-badge');
          assert.equal(await badge.isVisible(), debug && !query);
          if (debug && !query) {
            await badge.locator('summary').click();
            await visible(badge.getByText(/Failed to resolve component: UnknownWidget/));
          }
          const environment = debug ? 'development' : 'production';
          assert.deepEqual(await page.evaluate(() => JSON.parse(document.body.dataset.env)), [
            debug,
            !debug,
            environment,
            environment,
          ]);
          assert.ok(
            await page.evaluate(() => globalThis.__PUIVue3Vue === globalThis.__PUIVue3Runtime.m0),
          );
          await button.click();
          await visible(page.locator('#pui-boot-error'));
          assert.match(await page.locator('#pui-boot-error').innerText(), /Vue click failed/);
        },
        { failing: true, query },
      );
    }
  }
  const invalid = run(skill, ['--dir', directory, '--mode', 'verbose']);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stdout, /MODE_INVALID/);
});

test('async package components and local SFC calls preserve distinct source anchors under file://', async (t) => {
  const directory = resolve(scratch, 'anchors & source');
  put(directory, 'LocalCard.vue', '<template>\n  <article>Local card</article>\n</template>');
  put(
    directory,
    'App.vue',
    `<script setup>
import { defineAsyncComponent } from 'vue';
import LocalCard from './LocalCard.vue';
const ChatPanel = defineAsyncComponent(() => import('huawei-partner-ai-ui').then(m => m.ChatPanel));
const Card = defineAsyncComponent(() => { return import('@workbench/ui-vue3').then(({ WorkbenchCard }) => { return WorkbenchCard }); });
const LazyLocal = defineAsyncComponent(() => import('./LocalCard.vue'));
</script>
<template>
  <main>
    <ChatPanel :messages="[]" />
    <Card>Public card</Card>
    <LocalCard/>
    <LazyLocal/>
  </main>
</template>`,
  );
  const out = resolve(realpathSync(scratch), 'render');
  const result = await buildOfflinePreview({ directory, tools, out });
  const html = readFileSync(result.htmlPath, 'utf8');
  assert.ok(!html.includes(realpathSync(scratch)));
  assert.ok(!readFileSync(resolve(out, 'preview-data.js'), 'utf8').includes(realpathSync(scratch)));
  const browser = await chromium.launch();
  t.after(() => browser.close());
  await filePage(browser, result.htmlPath, async (page) => {
    assert.equal(
      await page.locator('meta[name="pui-source-root"]').getAttribute('content'),
      relative(out, realpathSync(directory)),
    );
    for (const line of [10, 11])
      await visible(page.locator(`[data-vue-source="App.vue:${line}"][data-vue-component="App"]`));
    for (const line of [12, 13])
      await visible(
        page.locator(
          `article[data-vue-source="LocalCard.vue:2"][data-vue-usage="App.vue:${line}"]`,
        ),
      );
  });
});

test('Portal floor sources pass consumer rules and run together in one offline HTML', async (t) => {
  const directory = resolve(scratch, 'portal-samples');
  const output = resolve(scratch, 'portal-single');
  const index = JSON.parse(readFileSync(resolve(skill, 'references/quick/index.json'), 'utf8'));
  const samples = index.entries.filter((entry) =>
    entry.package === 'huawei-partner-portal-ui' && entry.kind === 'recipe');
  assert.equal(samples.length, 15);
  for (const { name, reference } of samples) {
    const guide = readFileSync(resolve(skill, 'references', reference), 'utf8');
    const source = guide.match(/```vue\n([\s\S]*?)\n```/);
    assert.ok(source, reference);
    put(directory, name + '.vue', source[1]);
  }
  put(directory, 'App.vue', [
    '<script setup lang="ts">',
    ...samples.map(({ name }) => `import ${name} from './${name}.vue';`),
    '</script>',
    '<template><main>',
    ...samples.map(({ name }) => `<section id="${name}"><${name} /></section>`),
    '</main></template>',
  ].join('\n'));
  const result = run(skill, ['--dir', directory, '--entry', 'App.vue', '--out', output,
    '--types', '--single', '--mode', 'share']);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /CHECK: OK/);
  assert.deepEqual(readdirSync(output), [htmlName]);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  await filePage(browser, resolve(output, htmlName), async (page) => {
    for (const { name } of samples) await visible(page.locator('#' + name));
    const welcome = page.locator('#WelcomeHero');
    await welcome.getByRole('button', { name: '了解合作方向' }).click();
    await visible(welcome.getByRole('button', { name: '收起合作方向' }));
  });
});

test('local and single HTML previews resync the same feature manifest without changing SFCs', async () => {
  const directory = resolve(scratch, 'sync-preview');
  createFeature({ name: 'sync-preview', template: 'blank', directory });
  const page = 'pages/blank/Page.vue';
  const doc = resolve(directory, 'DELIVERY.md');
  const manifest = resolve(directory, 'delivery.json');
  const read = () => JSON.parse(readFileSync(manifest, 'utf8'));
  const source = `<script setup>
    import { WorkbenchButton } from '@workbench/ui-vue3';
    import Card from './LocalCard.vue';
  </script><template><Card/><WorkbenchButton/></template>`;
  put(directory, page, source);
  put(directory, 'pages/blank/LocalCard.vue', '<template><article>Card</article></template>');
  await buildOfflinePreview({ directory, tools });
  assert.deepEqual(read().pages[0].components, ['WorkbenchButton']);
  assert.deepEqual(
    read().customComponents.map((c) => c.file),
    ['pages/blank/LocalCard.vue'],
  );
  assert.equal(readFileSync(resolve(directory, page), 'utf8'), source);
  const before = readFileSync(manifest);
  await buildOfflinePreview({ directory, tools, single: true });
  assert.deepEqual(readFileSync(manifest), before);
  put(directory, page, '<template><main>Done</main></template>');
  await buildOfflinePreview({ directory, tools, single: true });
  assert.deepEqual(read().pages[0].components, []);
  assert.deepEqual(read().customComponents, []);
  const text = readFileSync(doc, 'utf8');
  assert.equal(text.match(/## 组件清单/g)?.length, 1);
  assert.doesNotMatch(text, /LocalCard|WorkbenchButton/);
});

test('offline Workbench drawers move on both axes, honor reduced motion and finish leaving', async t => {
  const directory = resolve(scratch, 'drawer-preview');
  put(directory, 'App.vue', `<script setup>
import { ref } from 'vue';
import { WorkbenchButton, WorkbenchDrawer } from '@workbench/ui-vue3';
const open = ref(false);
const placement = location.hash.slice(1);
</script>
<template><WorkbenchButton id="open" @click="open=true">打开</WorkbenchButton>
<WorkbenchDrawer v-model="open" :placement="placement" title="核对申请">资料</WorkbenchDrawer></template>`);
  const { htmlPath } = await buildOfflinePreview({ directory, entry: 'App.vue', single: true, tools });
  const browser = await chromium.launch();
  t.after(() => browser.close());
  for (const [placement, reducedMotion] of [['right','no-preference'],['bottom','no-preference'],['right','reduce']]) {
    const page = await browser.newPage({reducedMotion});
    await page.goto(pathToFileURL(htmlPath).href + '#' + placement);
    await page.locator('#open').waitFor({timeout:5000});
    const events = await page.evaluate(async () => {
      const seen = [];
      document.addEventListener('transitionrun', e => {
        if (e.propertyName === 'transform' && e.target.matches('.wb-drawer'))
          seen.push(e.target.parentElement.className);
      });
      document.querySelector('#open').click();
      await new Promise(resolve => setTimeout(resolve, 450));
      document.querySelector('.wb-drawer__close').click();
      await new Promise(resolve => setTimeout(resolve, 450));
      return seen;
    });
    if (reducedMotion === 'reduce') assert.deepEqual(events, []);
    else for (const phase of ['enter','leave'])
      assert.ok(events.some(name => name.includes('wb-drawer-' + placement + '-' + phase + '-active')), events.join('; '));
    assert.equal(await page.locator('.wb-drawer').count(), 0);
    await page.close();
  }
});

test('previews reject native controls without --check and record unresolved public placeholders', async () => {
  const directory = resolve(scratch, 'ui-placeholder');
  createFeature({name:'ui-placeholder',template:'blank',directory});
  const page = 'pages/blank/Page.vue';
  put(directory, page, '<template><input type="date"/></template>');
  await assert.rejects(buildOfflinePreview({directory,tools}), /NATIVE_SUBSTITUTE.*WorkbenchDatePicker/);
  const fixture = '<script setup>import {WorkbenchEmptyState} from "@workbench/ui-vue3"</script><template><WorkbenchEmptyState type="coming-soon" title="标注暂不可用"';
  put(directory, page, fixture+' data-pui-gap="需要多层标注"/></template>');
  await buildOfflinePreview({directory,tools,single:true});
  const read = name => readFileSync(resolve(directory,name),'utf8');
  assert.match(read('DELIVERY.md'), /需要多层标注/);
  assert.equal(JSON.parse(read('delivery.json')).componentGaps.length, 1);
  put(directory, page, fixture.replace('coming-soon','no-data').replace('标注暂不可用','暂无数据')+'/></template>');
  await buildOfflinePreview({directory,tools,single:true});
  assert.doesNotMatch(read('DELIVERY.md'),/需要多层标注/);
  assert.equal(JSON.parse(read('delivery.json')).componentGaps, undefined);
});
