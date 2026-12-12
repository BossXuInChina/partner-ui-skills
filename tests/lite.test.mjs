import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { distributedSkills, vue3Profiles } from '../build/skill-manifest.mjs';
import { packRoot, sha256 } from '../build/verify-lock.mjs';

// Run against actual ZIPs outside the checkout so the maintainer's node_modules
// cannot silently supply the compilers needed by an uninstalled consumer.
test('standalone lite ZIPs support offline queries, SFC previews and static review', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'partner lite '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dist = join(packRoot, 'dist/lite');
  const sums = readFileSync(join(dist, 'SHA256SUMS'), 'utf8').trim().split('\n');
  const python = process.env.SKILLS_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const run = (name, script, ...args) =>
    execFileSync(process.execPath, [join(root, name, 'scripts', script), ...args], {
      cwd: root,
      env: { ...process.env, NODE_PATH: '', PATH: '' },
      encoding: 'utf8',
    });
  for (const name of [...distributedSkills, 'studio']) {
    const zip = join(dist, name + '.zip');
    assert.ok(sums.includes(sha256(readFileSync(zip)) + '  ' + name + '.zip'));
    execFileSync(python, ['-m', 'zipfile', '-e', zip, root]);
    if (name === 'studio') {
      for (const file of ['index.html', 'studio-standalone.html', 'FONT-LICENSE.txt'])
        assert.ok(existsSync(join(root, name, file)), file);
      continue;
    }
    assert.ok(!existsSync(join(root, name, 'assets/studio')));
    assert.ok(existsSync(join(root, name, 'SKILL.md')));
    if (name === 'design-requirement-canvas') continue;
    const api = run(name, 'assets.mjs', 'show', '--ids', 'wb-table,wb-drawer', '--view', 'sig');
    assert.match(api, /wb-table/);
    assert.match(api, /wb-drawer/);
  }
  const page = join(root, 'workbench-list');
  run('partner-ui-vue3', 'new_feature.mjs', 'my-list', '--template', 'workbench-list', '--out', page);
  for (const { name } of vue3Profiles) {
    const out = join(root, name + '-preview');
    run(name, 'preview_sfc.mjs', '--dir', page, '--out', out, '--single', '--check', '--types');
    const html = readFileSync(join(out, 'index.partner-vue3.html'), 'utf8');
    assert.doesNotMatch(html, /<script src=|<link rel="stylesheet"/);
    // The single-file loader decodes the script payload before Vue mounts.
    const payloads = html.matchAll(/\["script","([A-Za-z0-9+/=]+)"\]/g);
    assert.ok([...payloads].some(([, data]) => Buffer.from(data, 'base64').includes('data-vue-source')));
  }
  const report = JSON.parse(run('partner-ui-review', 'static.mjs', page, '--json'));
  assert.ok(report.files > 0);
  assert.equal(report.errors, 0);
});
