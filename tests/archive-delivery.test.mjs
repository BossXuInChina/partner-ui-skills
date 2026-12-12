import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync, strToU8 } from 'fflate';
import { archiveDelivery, stageDelivery } from '../build/archive-delivery.mjs';
import { verifyDelivery, verifyRemote, ACTIVE_SKILLS, SKILLS } from '../build/verify-delivery.mjs';
import { checkDeliveryRelease } from '../build/check-delivery-release.mjs';

const archive = (input, root) => archiveDelivery(input, root, 'test-release', () => {});
const hash = (value) => createHash('sha256').update(value).digest('hex');
function makeFixture() {
  const temp = mkdtempSync(resolve(tmpdir(), 'skill-archive-test-'));
  const root = resolve(temp, 'delivery');
  mkdirSync(root);
  for (const name of SKILLS) mkdirSync(resolve(root, name));
  writeFileSync(resolve(root, 'index.json'), JSON.stringify({ schemaVersion: 2, archives: [] }));
  return { temp, root };
}
function makeRelease(temp, label, commit) {
  const dir = resolve(temp, label);
  mkdirSync(dir);
  const version = '1.0.0-preview.1';
  const skills = ACTIVE_SKILLS.map((name) => {
    const file = `${name}-${version}.zip`;
    const bytes = Buffer.from(
      zipSync({
        [`${name}/SKILL.md`]: strToU8(`---\nname: ${name}\n---\n${label}`),
        [`${name}/skill.json`]: strToU8(JSON.stringify({ name, version })),
      }),
    );
    writeFileSync(resolve(dir, file), bytes);
    return { name, version, file, bytes: bytes.length, sha256: hash(bytes) };
  });
  const manifest = Buffer.from(
    JSON.stringify({ profile: 'full', source: { commit, dirty: false }, skills }),
  );
  const verifier = Buffer.from('// verifier\n');
  writeFileSync(resolve(dir, 'release-manifest.json'), manifest);
  writeFileSync(resolve(dir, 'verify-installers.mjs'), verifier);
  writeFileSync(
    resolve(dir, 'SHA256SUMS'),
    [
      ...skills.map((s) => `${s.sha256}  ${s.file}`),
      `${hash(manifest)}  release-manifest.json`,
      `${hash(verifier)}  verify-installers.mjs`,
    ].join('\n') + '\n',
  );
  return { dir, skills };
}

test('archives independent versions with provenance, verifies integrity and permits identical replay', () => {
  const { temp, root } = makeFixture();
  try {
    const release = makeRelease(temp, 'first', 'a'.repeat(40));
    assert.equal(archive(release.dir, root).added, 4);
    assert.equal(verifyDelivery(root).archives.length, 4);
    assert.ok(verifyDelivery(root).archives.every((entry) => entry.origin === 'packaged-build'));
    assert.equal(archive(release.dir, root).added, 0);
    const entry = verifyDelivery(root).archives[0];
    writeFileSync(resolve(root, entry.file), 'tampered');
    assert.throws(() => verifyDelivery(root), /Unexpected local archive/);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('refuses same version with different bytes without overwriting prior history', () => {
  const { temp, root } = makeFixture();
  try {
    const oldRelease = makeRelease(temp, 'first', 'a'.repeat(40));
    archive(oldRelease.dir, root);
    const originalIndex = readFileSync(resolve(root, 'index.json'));
    const entry = verifyDelivery(root).archives[0];
    const original = readFileSync(resolve(root, entry.provenance));
    const replacement = makeRelease(temp, 'second', 'b'.repeat(40));
    assert.throws(
      () => archive(replacement.dir, root),
      /Version already exists with different content/,
    );
    assert.deepEqual(readFileSync(resolve(root, entry.provenance)), original);
    assert.deepEqual(readFileSync(resolve(root, 'index.json')), originalIndex);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('rejects altered release bytes before modifying the archive', () => {
  const { temp, root } = makeFixture();
  try {
    const release = makeRelease(temp, 'first', 'a'.repeat(40));
    writeFileSync(resolve(release.dir, release.skills[0].file), 'tampered');
    assert.throws(() => archive(release.dir, root), /Checksum mismatch/);
    assert.equal(verifyDelivery(root).archives.length, 0);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('checks existing versioned deliveries against a build while allowing new versions', () => {
  const skill = {
    name: 'partner-ui-pages',
    version: '1.0.0',
    file: 'partner-ui-pages-1.0.0.zip',
    sha256: 'a'.repeat(64),
    bytes: 12,
  };
  const archived = {
    file: `${skill.name}/${skill.file}`,
    version: skill.version,
    sha256: skill.sha256,
    bytes: skill.bytes,
  };
  assert.deepEqual(checkDeliveryRelease({ archives: [archived] }, { skills: [skill] }), {
    status: 'PASS',
    compared: 1,
    notYetArchived: 0,
  });
  assert.throws(
    () =>
      checkDeliveryRelease(
        { archives: [archived] },
        { skills: [{ ...skill, sha256: 'b'.repeat(64) }] },
      ),
    /differs from this build/,
  );
  assert.equal(checkDeliveryRelease({ archives: [] }, { skills: [skill] }).notYetArchived, 1);
});

test('upload plan is incremental and a failed remote check never updates the index', (t) => {
  const { temp, root } = makeFixture();
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const release = makeRelease(temp, 'first', 'a'.repeat(40));
  const dir = resolve(temp, 'stage');
  assert.equal(stageDelivery(release.dir, root, 'new-release', dir).added, 4);
  assert.throws(
    () =>
      archiveDelivery(release.dir, root, 'new-release', () => {
        throw new Error('missing published asset');
      }),
    /missing published asset/,
  );
  assert.equal(verifyDelivery(root).archives.length, 0);
  archive(release.dir, root);
  const index = verifyDelivery(root);
  assert.equal(stageDelivery(release.dir, root, 'replay', resolve(temp, 'unused')).added, 0);
  const last = index.archives.pop();
  writeFileSync(resolve(root, 'index.json'), JSON.stringify(index));
  const delta = stageDelivery(release.dir, root, 'partial', resolve(temp, 'delta'));
  assert.deepEqual(
    delta.files.filter((f) => f.endsWith('.zip')),
    [last.file.split('/')[1]],
  );
  assert.equal(delta.reused.length, 3);
  assert.ok(delta.reused.every((entry) => entry.releaseTag === 'test-release'));
  assert.throws(
    () => stageDelivery(release.dir, root, 'test-release', resolve(temp, 'bad')),
    /new release tag/,
  );
});

test('checks release metadata once per tag and rejects corrupt downloads or missing assets', (t) => {
  const { temp, root } = makeFixture();
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const release = makeRelease(temp, 'first', 'a'.repeat(40));
  archive(release.dir, root);
  const { archives } = verifyDelivery(root);
  const assets = new Map(
    release.skills.map((item) => [
      item.file,
      {
        size: item.bytes,
        digest: 'sha256:' + item.sha256,
        state: 'uploaded',
      },
    ]),
  );
  let calls = 0;
  const lookup = () => {
    calls++;
    return assets;
  };
  const fetch = (tag, file) => resolve(release.dir, file);
  verifyRemote(archives, { lookup, fetch, download: true });
  assert.equal(calls, 1);
  writeFileSync(resolve(release.dir, release.skills[0].file), 'broken');
  assert.throws(
    () => verifyRemote(archives, { lookup, fetch, download: true }),
    /Downloaded archive mismatch/,
  );
  assets.delete(release.skills[0].file);
  assert.throws(() => verifyRemote(archives, { lookup }), /Release asset mismatch/);
  for (const tag of ['../tag', '--bad', 'tag/a', 'bad.', 'bad.lock', '', null]) {
    assert.throws(
      () =>
        verifyDelivery(root, { schemaVersion: 2, archives: [{ ...archives[0], releaseTag: tag }] }),
      /Invalid delivery entry/,
    );
  }
});

test('preserves the complete migration snapshot including both original Review 0.1.6 builds', () => {
  const { archives } = verifyDelivery(fileURLToPath(new URL('../delivery/', import.meta.url)));
  const first =
    JSON.stringify({ schemaVersion: 2, archives: archives.slice(0, 39) }, null, 2) + '\n';
  assert.equal(hash(first), '12de959d7f835cc49ca268004d4827661302150644d5d9e65116e3116c112787');
});

test('offline checks bind each indexed installer to the retained source manifest and verifier', (t) => {
  const { temp, root } = makeFixture();
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  archive(makeRelease(temp, 'first', 'a'.repeat(40)).dir, root);
  const index = verifyDelivery(root);
  const [entry] = index.archives;
  const path = resolve(root, entry.provenance);
  for (const change of [
    { version: '9.0.0' },
    { bytes: entry.bytes + 1 },
    { sha256: 'b'.repeat(64) },
  ]) {
    assert.throws(
      () => verifyDelivery(root, { schemaVersion: 2, archives: [{ ...entry, ...change }] }),
      /Provenance mismatch/,
    );
  }
  writeFileSync(resolve(path, '../verify-installers.mjs'), '// replaced');
  assert.throws(() => verifyDelivery(root), /Checksum mismatch: verify-installers/);
});
