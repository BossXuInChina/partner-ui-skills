import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFeature } from '../skills/partner-ui-vue3/scripts/new_feature.mjs';
import { buildOfflinePreview } from '../skills/partner-ui-vue3/scripts/preview_sfc.mjs';
import {
  findBrowserExecutable,
  verifyPreviewHtml,
} from '../skills/partner-ui-vue3/scripts/preview_verify.mjs';

const skill = fileURLToPath(new URL('../skills/partner-ui-vue3/', import.meta.url));
const scratch = mkdtempSync(resolve(tmpdir(), 'pui-verify-test-'));
const verify = resolve(scratch, 'preview_verify.mjs');
const preview = resolve(skill, 'scripts/preview_sfc.mjs');
const browser = findBrowserExecutable();
const skipBrowser = browser ? false : 'Chrome, Edge or Chromium is unavailable';
test.before(() => copyFileSync(resolve(skill, 'scripts/preview_verify.mjs'), verify));
test.after(() => rmSync(scratch, { recursive: true, force: true }));

function run(script, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, ...args], {
      cwd: scratch,
      env,
      timeout: 90_000,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (data) => {
      stdout += data;
    });
    child.stderr.setEncoding('utf8').on('data', (data) => {
      stderr += data;
    });
    child.once('error', reject);
    child.once('close', (status) => resolve({ status, stdout, stderr }));
  });
}

function fixture(file, source) {
  const path = resolve(scratch, file);
  writeFileSync(path, source);
  return path;
}

const workspaceSteps = [
  { action: 'click', role: 'radio', name: '待跟进' },
  { action: 'waitText', text: '经营事项（2）', timeoutMs: 5000 },
  { action: 'click', role: 'button', name: '问问 AI' },
  { action: 'waitText', text: '可以先从这些经营事项入手：', timeoutMs: 5000 },
  { action: 'expectSelector', selector: '[data-ai-component="ChatPanel"]' },
  { action: 'expectNoText', text: 'Vue 3 预览运行失败' },
];

test('standalone CLI validates flags and reports missing or failed browser startup as NOT_RUN', async () => {
  const html = fixture('minimal.html', '<div id="app"><p>Mounted</p></div>');
  const invalid = await run(verify, ['--html', html, '--timeout', '0']);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /--timeout must be a positive integer/);
  const missingHtml = await run(verify, []);
  assert.equal(missingHtml.status, 1);
  assert.match(missingHtml.stderr, /--html is required/);
  const badSteps = fixture('bad-steps.json', JSON.stringify([{ action: 'eval', code: 'x' }]));
  const invalidSteps = await run(verify, ['--html', html, '--steps', badSteps]);
  assert.equal(invalidSteps.status, 1);
  assert.match(invalidSteps.stderr, /STEPS_INVALID.*step 1/);

  const out = resolve(scratch, 'not-run.json');
  const noBrowser = resolve(scratch, 'nonexistent-chrome');
  const environment = { ...process.env, PATH: '', NODE_PATH: '', PUI_BROWSER: noBrowser };
  const missing = await run(verify, ['--html', html, '--out', out], environment);
  assert.equal(missing.status, 2, missing.stderr);
  assert.match(missing.stdout, /^RESULT: NOT_RUN\nREASON: .*not found/m);
  assert.equal(JSON.parse(readFileSync(out, 'utf8')).status, 'not-run');
  assert.equal(findBrowserExecutable(noBrowser), undefined);
  const cannotStart = await run(
    verify,
    ['--html', html, '--browser', process.execPath, '--json'],
    environment,
  );
  assert.equal(cannotStart.status, 2, cannotStart.stderr);
  assert.match(JSON.parse(cannotStart.stdout).reason, /Browser could not start CDP/);
});

test(
  'Chrome verifies the offline AI workspace in both viewports, including filtering and reply',
  { skip: skipBrowser },
  async () => {
    const directory = resolve(scratch, 'workspace');
    createFeature({ name: 'workspace', template: 'ai-workspace-chat', directory });
    const { htmlPath } = await buildOfflinePreview({ directory });
    const screenshots = resolve(scratch, 'screenshots');
    const out = resolve(scratch, 'workspace-report.json');
    const steps = fixture('workspace-steps.json', JSON.stringify({ steps: workspaceSteps }));
    const result = await run(verify, [
      '--html',
      htmlPath,
      '--browser',
      browser,
      '--steps',
      steps,
      '--screenshot',
      screenshots,
      '--out',
      out,
    ]);
    assert.equal(
      result.status,
      0,
      result.stdout + result.stderr + (existsSync(out) ? readFileSync(out, 'utf8') : ''),
    );
    assert.match(result.stdout, /^RESULT: OK\b/m);
    assert.match(result.stdout, /VIEWPORTS: 1440x900=ok, 1280x800=ok/);
    assert.match(result.stdout, /ERRORS: page=0, console=0, boot=0, vueWarnings=0/);
    const report = JSON.parse(readFileSync(out, 'utf8'));
    assert.deepEqual(
      report.viewports.map(({ width, height }) => [width, height]),
      [
        [1440, 900],
        [1280, 800],
      ],
    );
    assert.equal(report.steps.length, workspaceSteps.length);
    assert.ok(report.steps.every(({ status, durationMs }) => status === 'pass' && durationMs >= 0));
    assert.ok(report.viewports[0].keyAnchors.ChatPanel > 0);
    for (const {
      width,
      height,
      mounted,
      sourceAnchorCount,
      scrollbarCheck,
      keyAnchors,
    } of report.viewports) {
      assert.equal(mounted, true);
      assert.ok(sourceAnchorCount > 0);
      assert.equal(scrollbarCheck.hasWorkbenchScrollbar, true);
      assert.ok(keyAnchors.AssistantHostLayout > 0 && keyAnchors.WorkspaceSmartCard > 0);
      const png = readFileSync(resolve(screenshots, `${width}x${height}.png`));
      assert.equal(png.subarray(1, 4).toString(), 'PNG');
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height]);
    }
  },
);

test(
  'debug Vue warnings fail the browser gate and can be explicitly allowed',
  { skip: skipBrowser },
  async () => {
    const directory = resolve(scratch, 'vue-warning');
    mkdirSync(directory);
    writeFileSync(
      resolve(directory, 'App.vue'),
      '<template><main>Mounted <UnknownWidget /></main></template>',
    );
    const { htmlPath } = await buildOfflinePreview({ directory, mode: 'debug' });
    const fail = await verifyPreviewHtml({ html: htmlPath, browser });
    assert.equal(fail.status, 'fail', JSON.stringify(fail, null, 2));
    assert.ok(
      fail.viewports.every(
        (item) => item.mounted && item.vueWarnings.some(({ msg }) => msg.includes('UnknownWidget')),
      ),
    );
    const passed = await run(verify, [
      '--html',
      htmlPath,
      '--browser',
      browser,
      '--allow-vue-warnings',
    ]);
    assert.equal(passed.status, 0, passed.stderr + passed.stdout);
  },
);

test(
  'captures console errors, uncaught exceptions and a visible boot error',
  { skip: skipBrowser },
  async () => {
    const html = fixture(
      'browser-errors.html',
      `<!doctype html>
    <div id="app"><p data-template-ready="false">Mounted</p></div>
    <p id="pui-boot-error" hidden>Boot failed</p>
    <script>
      requestAnimationFrame(() => {
        document.getElementById('pui-boot-error').hidden = false;
        console.error('console probe');
        throw new Error('page probe');
      });
    </script>`,
    );
    const report = await verifyPreviewHtml({ html, browser });
    assert.equal(report.status, 'fail');
    for (const item of report.viewports) {
      assert.equal(item.mounted, true);
      assert.equal(item.bootErrorVisible, true);
      assert.equal(item.bootErrorText, 'Boot failed');
      assert.deepEqual(item.consoleErrors, ['console probe']);
      assert.match(item.pageErrors[0], /page probe/);
    }
  },
);

test(
  'supports form entry, keyboard handling and declarative assertions',
  { skip: skipBrowser },
  async () => {
    const html = fixture(
      'form.html',
      `<!doctype html><div id="app">
    <form><label for="query">Search</label><input id="query" placeholder="Type a search"></form>
    <button type="button">Reset</button><output>Waiting</output></div>
    <script>
      const input = document.querySelector('input');
      const output = document.querySelector('output');
      input.oninput = () => { output.dataset.input = input.value };
      input.onchange = () => { output.dataset.change = input.value };
      document.querySelector('form').onsubmit = event => {
        event.preventDefault();
        output.textContent = 'Search: ' + input.value;
      };
      document.querySelector('button').onclick = () => { output.textContent = 'Ready' };
    </script>`,
    );
    const steps = [
      { action: 'fill', label: 'Search', value: 'hello' },
      { action: 'expectAttr', selector: 'output', attr: 'data-input', contains: 'ell' },
      { action: 'expectAttr', selector: 'output', attr: 'data-change', equals: 'hello' },
      { action: 'fill', placeholder: 'Type a search', value: 'test' },
      { action: 'press', selector: '#query', key: 'Enter' },
      { action: 'expectText', text: 'Search: test' },
      { action: 'click', text: 'Reset' },
      { action: 'waitIdle' },
      { action: 'expectNoText', text: 'Search: test' },
      { action: 'expectText', text: 'Ready' },
      { action: 'expectSelector', selector: 'form input', minCount: 1 },
    ];
    const report = await verifyPreviewHtml({ html, browser, steps });
    assert.equal(report.status, 'pass', JSON.stringify(report, null, 2));
    assert.equal(report.steps.length, steps.length);
  },
);

test(
  'preview CLI runs check and both forms of verify, and propagates NOT_RUN',
  { skip: skipBrowser },
  async () => {
    const directory = resolve(scratch, 'chained-workspace');
    createFeature({ name: 'chained', template: 'ai-workspace-chat', directory });
    const out = resolve(scratch, 'chained-report.json');
    const base = ['--dir', directory, '--check', '--browser', browser];
    const plain = await run(preview, [...base, '--verify']);
    assert.equal(plain.status, 0, plain.stdout + plain.stderr);
    assert.match(plain.stdout, /CHECK: OK[\s\S]+RESULT: OK[\s\S]+VERIFY: OK/);
    const steps = fixture('chain steps.json', JSON.stringify(workspaceSteps));
    const chained = await run(preview, [
      ...base,
      '--verify=' + steps,
      '--verify-out',
      out,
      '--single',
    ]);
    assert.equal(chained.status, 0, chained.stdout + chained.stderr);
    assert.match(chained.stdout, /CHECK: OK[\s\S]+RESULT: OK[\s\S]+VERIFY: OK/);
    assert.equal(JSON.parse(readFileSync(out, 'utf8')).steps.length, workspaceSteps.length);
    const noBrowser = await run(preview, [
      '--dir',
      directory,
      '--check',
      '--verify',
      '--browser',
      resolve(scratch, 'absent-browser'),
    ]);
    assert.equal(noBrowser.status, 2, noBrowser.stdout + noBrowser.stderr);
    assert.match(noBrowser.stdout, /CHECK: OK[\s\S]+RESULT: OK[\s\S]+VERIFY: NOT_RUN/);
  },
);

test('preview CLI stops before bundling on failed checks and forwards --types', async () => {
  const fakeSkill = resolve(scratch, 'check-contract');
  mkdirSync(resolve(fakeSkill, 'scripts'), { recursive: true });
  const cli = resolve(fakeSkill, 'scripts/preview_sfc.mjs');
  copyFileSync(preview, cli);
  cpSync(resolve(skill, 'scripts/preview'), resolve(fakeSkill, 'scripts/preview'), {
    recursive: true,
  });
  const check = resolve(fakeSkill, 'scripts/check_vue.mjs');
  writeFileSync(check, 'console.log(JSON.stringify(process.argv.slice(2))); process.exitCode = 1;');
  const output = resolve(scratch, 'check-prevented-build');
  const result = await run(cli, ['--dir', fakeSkill, '--out', output, '--types', '--verify']);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^CHECK: FAIL/);
  assert.deepEqual(JSON.parse(result.stdout.trimEnd().split('\n')[1]), [fakeSkill, '--types']);
  assert.doesNotMatch(result.stdout, /RESULT: OK|VERIFY:/);
  assert.ok(!existsSync(output));
});
