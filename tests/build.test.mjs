import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { checkGenerated, verifiedStudio, writeGenerated } from '../build/generated.mjs';
import { generatePortalReferences } from '../build/portal-references.mjs';
import {
  loadPinnedPackages,
  packRoot,
  json,
  sha256,
  validateComponentsCatalog,
} from '../build/verify-lock.mjs';
import { distributedSkills, packageSkills, vue3Profiles } from '../build/consumer-pack.mjs';
import { execFileSync } from 'node:child_process';

function fixture(run) {
  const root = mkdtempSync(resolve(tmpdir(), 'partner-pack-lock-'));
  try {
    return run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
test('Studio ships the original Pages fonts and license from a single source', () => {
  const fonts = resolve(packRoot, 'skills/partner-ui-pages/assets/fonts');
  const notice = readFileSync(resolve(fonts, 'NOTICE.md'), 'utf8');
  const hashes = new Map(
    [...notice.matchAll(/^- (\S+)\s+([a-f0-9]{64})\s*$/gm)].map(([, name, digest]) => [name, digest]),
  );
  const { files } = json(resolve(packRoot, 'build/generated-files.json'));
  for (const name of ['HarmonyOS_Sans.ttf', 'HarmonyOS_Sans_SC.ttf', 'LICENSE.txt']) {
    const digest = sha256(readFileSync(resolve(fonts, name)));
    const output = name === 'LICENSE.txt'
      ? 'shared/gallery/FONT-LICENSE.txt'
      : 'shared/gallery/assets/' + name.slice(0, -4) + '-';
    assert.equal(hashes.get(name), digest, name);
    const matches = Object.keys(files).filter((path) => path.startsWith(output));
    assert.equal(matches.length, 1, name);
    assert.equal(files[matches[0]], digest);
    assert.equal(existsSync(resolve(packRoot, 'gallery/fonts', name)), false);
  }
});

test('the real pinned archives supply all identities and their actual metadata capabilities', () => {
  const { packages } = loadPinnedPackages();
  assert.equal(packages.length, 3);
  assert.equal(
    packages[0].componentsSchemaSha256,
    '43dfeb418e57f1ab635eafbf5cc6e3c560b6448fc37ecf7b192026ada713faa1',
  );
  assert.equal(packages[1].componentsSchemaSha256, packages[0].componentsSchemaSha256);
  assert.deepEqual(packages[0].componentsSchema, packages[1].componentsSchema);
  const wb = packages.find((p) => p.name === '@workbench/ui-vue3');
  assert.deepEqual(Object.keys(wb.metadata), ['components', 'usage', 'tokens', 'icons', 'release']);
  assert.equal(wb.metadata.usage.assetCount, Object.keys(wb.metadata.components.assets).length);
  assert.equal(wb.metadata.icons.iconCount, wb.metadata.icons.icons.length);
  const ai = packages.find((p) => p.name === 'huawei-partner-ai-ui');
  assert.ok(ai.metadata.release);
  // This stage does not invent the structured AI export scheduled in its owning package.
  assert.equal(
    Object.hasOwn(ai.metadata, 'components'),
    Boolean(ai.manifest.exports?.['./components.json']),
  );
});

test('Portal references follow the locked public declarations and Workbench aliases', () => {
  const { packages } = loadPinnedPackages();
  const portal = packages.find((entry) => entry.name === 'huawei-partner-portal-ui');
  const workbench = packages.find((entry) => entry.name === '@workbench/ui-vue3');
  const { files, entries } = generatePortalReferences(portal, workbench);
  const catalog = JSON.parse(files.get('portal/api.json'));
  assert.deepEqual(catalog.package, {
    name: portal.name,
    version: portal.version,
    sourceCommit: portal.sourceCommit,
    sha256: portal.sha256,
  });
  const asset = (id) => catalog.assets.find((item) => item.id === id);
  assert.equal(asset('portal-site-layout').api.props.tabs.required, true);
  assert.ok(asset('portal-floor').api.events.some(({ name }) => name === 'update:modelValue'));
  assert.ok(asset('portal-hero').api.slots.some(({ name }) => name === 'media'));
  assert.equal(asset('portal-text-action').api.props.href.required, true);
  assert.ok(asset('portal-search-field').api.props.modelValue);
  assert.ok(asset('portal-link-sections').api.props.sections);
  const samples = entries.filter((entry) => entry.kind === 'recipe');
  assert.equal(samples.length, 15);
  for (const sample of samples) {
    assert.ok(!asset(sample.id));
    assert.match(files.get(sample.reference), /from 'huawei-partner-portal-ui'/);
    assert.doesNotMatch(files.get(sample.reference), /from '\.\./);
  }
  assert.equal(asset('portal-button').workbenchAsset, 'wb-button');
  assert.equal(asset('portal-avatar-group').api.props.items.type, 'AvatarGroupItem[]');
  assert.equal(asset('portal-demo-site').moduleName, portal.name + '/demo');
  assert.ok(
    entries.find(({ id }) => id === 'portal-floor').searchAliases.includes('update:modelValue'),
  );
  assert.deepEqual(
    Object.fromEntries(
      ['layout', 'floor', 'alias', 'demo', 'helper'].map((category) => [
        category,
        catalog.assets.filter((item) => item.category === category).length,
      ]),
    ),
    { layout: 2, floor: 17, alias: 96, demo: 1, helper: 3 },
  );
});

test('Portal lock rejects a matching-version archive built from a different Workbench commit', () =>
  fixture((root) => {
    cpSync(resolve(packRoot, 'vendor'), resolve(root, 'vendor'), { recursive: true });
    for (const name of ['source.lock.json', 'package.json'])
      cpSync(resolve(packRoot, name), resolve(root, name));
    const lockFile = resolve(root, 'source.lock.json');
    const lock = json(lockFile);
    const pin = lock.packages.find((entry) => entry.name === 'huawei-partner-portal-ui');
    const archive = resolve(root, pin.tarball);
    const unpack = resolve(root, 'unpack');
    mkdirSync(unpack);
    execFileSync('tar', ['-xzf', archive, '-C', unpack]);
    const manifest = json(resolve(unpack, 'package/package.json'));
    const exported = manifest.exports['./release.json'];
    const releaseFile = resolve(
      unpack,
      'package',
      typeof exported === 'string' ? exported : exported.import,
    );
    const release = json(releaseFile);
    release.workbench.sourceCommit = 'a'.repeat(40);
    writeFileSync(releaseFile, JSON.stringify(release));
    execFileSync('tar', ['-czf', archive, '-C', unpack, 'package']);
    pin.sha256 = sha256(readFileSync(archive));
    writeFileSync(lockFile, JSON.stringify(lock));
    assert.throws(
      () => loadPinnedPackages(root),
      /Portal must match its build-time Workbench identity/,
    );
  }));

test('lock verification rejects archive tampering, identity changes and dependency bypasses', () =>
  fixture((root) => {
    cpSync(resolve(packRoot, 'vendor'), resolve(root, 'vendor'), {
      recursive: true,
    });
    for (const name of ['source.lock.json', 'package.json'])
      cpSync(resolve(packRoot, name), resolve(root, name));
    const lock = json(resolve(root, 'source.lock.json'));
    const manifest = json(resolve(root, 'package.json'));
    const archive = resolve(root, lock.packages[0].tarball),
      original = readFileSync(archive);
    writeFileSync(archive, Buffer.concat([original, Buffer.from('tampered')]));
    assert.throws(() => loadPinnedPackages(root), /SHA-256 mismatch/);
    writeFileSync(archive, original);
    const changed = structuredClone(lock);
    changed.packages[0].sourceCommit = 'f'.repeat(40);
    writeFileSync(resolve(root, 'source.lock.json'), JSON.stringify(changed));
    assert.throws(() => loadPinnedPackages(root), /metadata identity/);
    writeFileSync(resolve(root, 'source.lock.json'), JSON.stringify(lock));
    manifest.dependencies[lock.packages[0].name] = 'latest';
    writeFileSync(resolve(root, 'package.json'), JSON.stringify(manifest));
    assert.throws(() => loadPinnedPackages(root), /must consume the locked archive/);
  }));
test('pinned schema rejects a mismatched pin and missing public export', () =>
  fixture((root) => {
    cpSync(resolve(packRoot, 'vendor'), resolve(root, 'vendor'), {
      recursive: true,
    });
    for (const name of ['source.lock.json', 'package.json'])
      cpSync(resolve(packRoot, name), resolve(root, name));
    const lock = json(resolve(root, 'source.lock.json'));
    const changed = structuredClone(lock);
    changed.componentsSchemaSha256 = '0'.repeat(64);
    writeFileSync(resolve(root, 'source.lock.json'), JSON.stringify(changed));
    assert.throws(
      () => loadPinnedPackages(root),
      /SOURCE_LOCK_INVALID: components schema SHA-256 mismatch/,
    );
    const archive = resolve(root, lock.packages[0].tarball),
      unpack = resolve(root, 'unpack');
    mkdirSync(unpack);
    execFileSync('tar', ['-xzf', archive, '-C', unpack]);
    const manifestFile = resolve(unpack, 'package/package.json'),
      manifest = json(manifestFile);
    delete manifest.exports['./components.schema.json'];
    writeFileSync(manifestFile, JSON.stringify(manifest));
    execFileSync('tar', ['-czf', archive, '-C', unpack, 'package']);
    lock.packages[0].sha256 = sha256(readFileSync(archive));
    writeFileSync(resolve(root, 'source.lock.json'), JSON.stringify(lock));
    assert.throws(
      () => loadPinnedPackages(root),
      /SOURCE_LOCK_INVALID: missing components schema export/,
    );
  }));
test('catalog cross-field checks reject contradictory public evidence', () => {
  const catalog = loadPinnedPackages().packages[1].metadata.components;
  const invalid = (change, error) => {
    const value = structuredClone(catalog);
    change(value, Object.values(value.assets)[0]);
    assert.throws(() => validateComponentsCatalog(value), error);
  };
  invalid((c) => c.assetCount++, /SOURCE_LOCK_INVALID: components catalog asset count/);
  invalid((c, a) => (a.id = 'wrong'), /components catalog asset id/);
  invalid((c, a) => (a.publicImport.moduleName = 'wrong'), /components catalog public import/);
  invalid((c, a) => (a.source.commit = 'wrong'), /components catalog source identity/);
  invalid((c, a) => (a.cases[0].unsupported = []), /components catalog case props/);
  invalid((c, a) => (a.cases[0].props = {}), /components catalog case props/);
  invalid((c, a) => {
    a.cases[0].props = 42;
    a.cases[0].propsStatus = 'derived';
  }, /components catalog case props/);
  invalid((c, a) => (a.status.unsupported = []), /components catalog status/);
  invalid((c, a) => (a.status = {}), /components catalog status/);
});
test('ordinary checks reject hand edits, missing files, unrecorded pages and cannot silently regenerate', () =>
  fixture((root) => {
    const files = new Map([['shared/references/a.md', 'actual package contract\n']]);
    writeGenerated(root, files);
    checkGenerated(root, files);
    const target = resolve(root, 'shared/references/a.md');
    writeFileSync(target, 'hand edited');
    assert.throws(() => checkGenerated(root, files), /GENERATED_DRIFT/);
    assert.equal(readFileSync(target, 'utf8'), 'hand edited');
    writeGenerated(root, files);
    mkdirSync(resolve(root, 'shared/references/workbench'), {
      recursive: true,
    });
    writeFileSync(resolve(root, 'shared/references/workbench/forged.md'), 'invented contract');
    assert.throws(() => checkGenerated(root, files), /unrecorded/);
    rmSync(resolve(root, 'shared/references/workbench'), { recursive: true });
    rmSync(target);
    assert.throws(() => checkGenerated(root, files), /GENERATED_DRIFT/);
  }));
test('consumer quick references reject hand edits, missing and unrecorded files', () =>
  fixture((root) => {
    const name = 'skills/partner-ui-vue3/references/quick/workbench/example.md';
    const files = new Map([[name, 'source contract\n']]);
    writeGenerated(root, files);
    checkGenerated(root, files);
    writeFileSync(resolve(root, name), 'edited');
    assert.throws(() => checkGenerated(root, files), /GENERATED_DRIFT/);
    writeGenerated(root, files);
    const extra = resolve(root, 'skills/partner-ui-vue3/references/quick/forged.md');
    writeFileSync(extra, 'not from package');
    assert.throws(() => checkGenerated(root, files), /unrecorded/);
    rmSync(extra);
    rmSync(resolve(root, name));
    assert.throws(() => checkGenerated(root, files), /GENERATED_DRIFT/);
  }));

test('generation rejects escaping paths and protects edited retired generated files', () =>
  fixture((root) => {
    assert.throws(
      () => writeGenerated(root, new Map([['../escape', 'bad']])),
      /GENERATED_PATH_INVALID|PATH_ESCAPES/,
    );
    const files = new Map([['shared/references/retired.md', 'generated']]);
    writeGenerated(root, files);
    writeFileSync(resolve(root, 'shared/references/retired.md'), 'a local edit');
    assert.throws(() => writeGenerated(root, new Map()), /REMOVAL_HAS_LOCAL_CHANGES/);
    assert.equal(
      readFileSync(resolve(root, 'shared/references/retired.md'), 'utf8'),
      'a local edit',
    );
  }));
test('managed prefix and ancestor symlinks cannot redirect generated writes outside the checkout', () =>
  fixture((root) =>
    fixture((outside) => {
      mkdirSync(resolve(root, 'shared'), { recursive: true });
      symlinkSync(outside, resolve(root, 'shared/references'), 'dir');
      const files = new Map([['shared/references/probe.md', 'must stay inside']]);
      assert.throws(() => writeGenerated(root, files), /GENERATED_SYMLINK/);
      assert.equal(existsSync(resolve(outside, 'probe.md')), false);
      rmSync(resolve(root, 'shared/references'));
      rmSync(resolve(root, 'shared'), { recursive: true });
      symlinkSync(outside, resolve(root, 'shared'), 'dir');
      assert.throws(() => writeGenerated(root, files), /GENERATED_SYMLINK/);
      assert.equal(existsSync(resolve(outside, 'references/probe.md')), false);
    }),
  ));
test('self-contained archives keep source and lockfiles while excluding installed dependencies and test/build output', () =>
  fixture((root) => {
    for (const name of [
      'package.json',
      'source.lock.json',
      'pnpm-lock.yaml',
      'pnpm-workspace.yaml',
    ])
      cpSync(resolve(packRoot, name), resolve(root, name));
    mkdirSync(resolve(root, 'vendor'));
    const fixtureLock = json(resolve(root, 'source.lock.json'));
    for (const pkg of fixtureLock.packages) {
      writeFileSync(resolve(root, pkg.tarball), 'fixture archive ' + pkg.name);
    }
    mkdirSync(resolve(root, 'shared/runtime'), { recursive: true });
    writeFileSync(resolve(root, 'shared/runtime/builder.mjs'), 'export {};');
    mkdirSync(resolve(root, 'shared/gallery/assets'), { recursive: true });
    writeFileSync(
      resolve(root, 'shared/gallery/index.html'),
      '<!doctype html><title>Generated gallery</title>',
    );
    writeFileSync(resolve(root, 'shared/gallery/assets/app.js'), 'export {};');
    mkdirSync(resolve(root, 'gallery'), { recursive: true });
    writeFileSync(resolve(root, 'gallery/serve.mjs'), 'export {};');
    for (const skill of ['partner-ui-vue3', 'partner-ui-review']) {
      const folder = resolve(root, 'skills', skill);
      mkdirSync(resolve(folder, 'assets/harness/src'), { recursive: true });
      writeFileSync(resolve(folder, 'SKILL.md'), '# Skill');
      writeFileSync(
        resolve(folder, 'skill.json'),
        JSON.stringify({ name: skill, version: '1.0.0' }),
      );
      if (skill === 'partner-ui-vue3')
        writeFileSync(resolve(folder, 'SKILL.octoagent.md'), '# OctoAgent Skill');
      writeFileSync(resolve(folder, 'assets/harness/src/main.ts'), 'export {};');
      for (const name of ['node_modules', 'dist', 'test-results', '.artifacts']) {
        mkdirSync(resolve(folder, 'assets/harness', name), { recursive: true });
        writeFileSync(resolve(folder, 'assets/harness', name, 'private-output.txt'), name);
      }
    }
    const vueTemplates = resolve(root, 'skills/partner-ui-vue3/assets/templates');
    for (const template of ['workbench-list', 'portal-role-learning']) {
      const folder = resolve(vueTemplates, template);
      mkdirSync(folder, { recursive: true });
      writeFileSync(resolve(folder, 'Page.vue'), '<template><main /></template>');
    }
    const canvas = resolve(root, 'skills/design-requirement-canvas');
    mkdirSync(resolve(canvas, 'scripts/__pycache__'), { recursive: true });
    mkdirSync(resolve(canvas, 'tests/.out'), { recursive: true });
    mkdirSync(resolve(canvas, 'node_modules'), { recursive: true });
    writeFileSync(resolve(canvas, 'SKILL.md'), '# Canvas');
    writeFileSync(
      resolve(canvas, 'skill.json'),
      JSON.stringify({ name: 'design-requirement-canvas', version: '1.0.0' }),
    );
    writeFileSync(resolve(canvas, 'package-lock.json'), '{}');
    writeFileSync(resolve(canvas, 'scripts/build_canvas.py'), '');
    writeFileSync(resolve(canvas, 'scripts/__pycache__/private-output.txt'), 'cache');
    writeFileSync(resolve(canvas, 'tests/.out/private-output.txt'), 'out');
    writeFileSync(resolve(canvas, 'node_modules/private-output.txt'), 'dep');
    const studio = resolve(root, 'shared/gallery');
    packageSkills(root, json(resolve(root, 'source.lock.json')), { studio });
    assert.deepEqual(distributedSkills, [
      'partner-ui-vue3',
      'partner-ui-vue3-octoagent',
      'partner-ui-review',
      'design-requirement-canvas',
    ]);
    for (const skill of distributedSkills)
      assert.match(readFileSync(resolve(root, 'dist', skill, 'INSTALL.md'), 'utf8'), /1\.0\.0/);
    for (const { name, profile, skillDoc } of vue3Profiles) {
      const folder = resolve(root, 'dist', name);
      assert.deepEqual(json(resolve(folder, 'skill.json')), { name, version: '1.0.0', profile });
      assert.deepEqual(
        readFileSync(resolve(folder, 'SKILL.md')),
        readFileSync(resolve(root, 'skills/partner-ui-vue3', skillDoc)),
      );
      assert.ok(!existsSync(resolve(folder, 'SKILL.octoagent.md')));
    }
    const canvasMembers = JSON.parse(
      execFileSync(
        'python3',
        [
          '-c',
          'import json,sys,zipfile;print(json.dumps(zipfile.ZipFile(sys.argv[1]).namelist()))',
          resolve(root, 'dist', 'design-requirement-canvas.zip'),
        ],
        { encoding: 'utf8' },
      ),
    );
    assert.deepEqual(canvasMembers.sort(), [
      'design-requirement-canvas/INSTALL.md',
      'design-requirement-canvas/SKILL.md',
      'design-requirement-canvas/package-lock.json',
      'design-requirement-canvas/scripts/build_canvas.py',
      'design-requirement-canvas/skill.json',
    ]);
    for (const skill of ['partner-ui-vue3', 'partner-ui-vue3-octoagent', 'partner-ui-review']) {
      const members = JSON.parse(
        execFileSync(
          'python3',
          [
            '-c',
            'import json,sys,zipfile;print(json.dumps(zipfile.ZipFile(sys.argv[1]).namelist()))',
            resolve(root, 'dist', skill + '.zip'),
          ],
          { encoding: 'utf8' },
        ),
      );
      assert.ok(members.includes(skill + '/assets/harness/src/main.ts'));
      assert.ok(members.includes(skill + '/pnpm-lock.yaml'));
      assert.ok(members.includes(skill + '/' + fixtureLock.packages[0].tarball));
      if (skill !== 'partner-ui-review') {
        assert.ok(members.includes(skill + '/assets/templates/portal-role-learning/Page.vue'));
        assert.ok(
          members.includes(skill + '/assets/harness/src/templates/workbench-list/Page.vue'),
        );
        assert.ok(
          !members.includes(skill + '/assets/harness/src/templates/portal-role-learning/Page.vue'),
        );
      }
      assert.ok(!members.some((name) => name.includes('private-output.txt')));
    }
    const tools = resolve(root, 'skills/partner-ui-vue3/scripts/preview-toolchain');
    mkdirSync(tools, { recursive: true });
    for (const file of [
      'typescript.cjs',
      'compiler-sfc.cjs',
      'Compiler-NOTICES.txt',
      'TypeScript-LICENSE.txt',
      'TypeScript-NOTICES.txt',
      'unused.wasm',
    ])
      writeFileSync(resolve(tools, file), file);
    const lite = resolve(root, 'dist/lite');
    const full = resolve(root, 'dist/partner-ui-vue3.zip');
    const before = sha256(readFileSync(full));
    packageSkills(root, fixtureLock, { lite: true, studio });
    assert.equal(sha256(readFileSync(full)), before);
    function members(name) {
      return JSON.parse(
        execFileSync(
          'python3',
          [
            '-c',
            'import json,sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(json.dumps(z.namelist()))',
            resolve(lite, name + '.zip'),
          ],
          { encoding: 'utf8' },
        ),
      );
    }
    assert.deepEqual(members('studio'), ['studio/assets/app.js', 'studio/index.html']);
    assert.deepEqual(members('design-requirement-canvas').sort(), canvasMembers);
    const canvasZip = resolve(lite, 'design-requirement-canvas.zip');
    const canvasHash = sha256(readFileSync(canvasZip));
    packageSkills(root, { ...fixtureLock, buildDate: '2030-01-01' }, { lite: true, studio });
    assert.equal(sha256(readFileSync(canvasZip)), canvasHash);
    packageSkills(root, fixtureLock, { lite: true, studio });
    const review = members('partner-ui-review');
    for (const file of [
      'compiler-sfc.cjs',
      'typescript.cjs',
      'TypeScript-LICENSE.txt',
      'Compiler-NOTICES.txt',
    ])
      assert.ok(review.includes('partner-ui-review/scripts/preview-toolchain/' + file));
    assert.ok(!review.some((file) => file.endsWith('unused.wasm')));
    for (const name of distributedSkills.filter((name) => name !== 'design-requirement-canvas')) {
      const contents = members(name);
      assert.ok(!contents.some((path) => path.includes('/assets/studio/')));
      assert.ok(contents.includes(name + '/scripts/serve_studio.mjs'));
      assert.ok(contents.includes(name + '/' + fixtureLock.packages[0].tarball));
      assert.equal(json(resolve(lite, name, 'skill.json')).name, name);
      assert.match(readFileSync(resolve(lite, name, 'INSTALL.md'), 'utf8'), /studio\.zip/);
      assert.match(readFileSync(resolve(lite, name, 'SKILL.md'), 'utf8'), /轻量版/);
    }
    const sums = readFileSync(resolve(lite, 'SHA256SUMS'), 'utf8');
    for (const name of [...distributedSkills, 'studio']) {
      const file = name + '.zip';
      assert.ok(sums.includes(sha256(readFileSync(resolve(lite, file))) + '  ' + file + '\n'));
    }
    packageSkills(root, fixtureLock, { lite: true, studio });
    assert.equal(readFileSync(resolve(lite, 'SHA256SUMS'), 'utf8'), sums);
  }));

test('Studio cache is optional, content-addressed and validated before packaging', () =>
  fixture((root) => {
    const files = new Map([
      ['shared/gallery/index.html', 'index'],
      ['shared/gallery/studio-standalone.html', 'standalone'],
      ['shared/gallery/renderer.html', 'renderer'],
      ['shared/gallery/metrics.json', '{}'],
      ['shared/gallery/FONT-LICENSE.txt', 'license'],
      ['shared/gallery/assets/entry.js', 'first'],
    ]);
    writeGenerated(root, files);
    checkGenerated(root, files);
    assert.equal(existsSync(resolve(root, 'shared/gallery/index.html')), false);
    assert.equal(verifiedStudio(root), null);
    assert.throws(() => packageSkills(root, {}), /STUDIO_NOT_PREPARED/);
    const first = verifiedStudio(root, files);
    assert.equal(verifiedStudio(root), first);
    files.set('shared/gallery/assets/entry.js', 'second');
    assert.throws(() => checkGenerated(root, files), /GENERATED_MANIFEST_DRIFT/);
    writeGenerated(root, files);
    const second = verifiedStudio(root, files);
    assert.notEqual(first, second);
    assert.equal(readFileSync(resolve(first, 'assets/entry.js'), 'utf8'), 'first');
    writeFileSync(resolve(second, 'assets/extra.js'), 'unrecorded');
    assert.throws(() => verifiedStudio(root), /unrecorded/);
    writeFileSync(resolve(second, 'assets/entry.js'), 'edited');
    assert.throws(() => verifiedStudio(root, files), /STUDIO_CACHE_DRIFT/);
    assert.equal(readFileSync(resolve(second, 'assets/entry.js'), 'utf8'), 'edited');
    writeFileSync(resolve(root, 'shared/gallery/index.html'), 'duplicate');
    assert.throws(() => checkGenerated(root, files), /unrecorded/);
  }));
