import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { buildConsumerPack } from './consumer-pack.mjs';
import { skillTargets } from './skill-manifest.mjs';
import { json, packRoot, sha256 } from './verify-lock.mjs';

const semver =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const profile = process.argv[2];
if (process.argv.length > 3 || (profile !== undefined && !['--lite', '--both'].includes(profile)))
  throw new Error('Usage: package-release.mjs [--lite|--both]');
const targets = (profile === '--both' ? [false, true] : [profile === '--lite']).map((lite) => {
  const dist = resolve(packRoot, lite ? 'dist/release-lite' : 'dist');
  const builds = lite ? resolve(packRoot, 'dist/lite') : dist;
  mkdirSync(dist, { recursive: true });
  return {
    lite,
    dist,
    builds,
    manifestPath: resolve(dist, 'release-manifest.json'),
    sumsPath: resolve(dist, 'SHA256SUMS'),
  };
});
for (const { manifestPath, sumsPath } of targets) {
  // A failed run must not leave an earlier manifest representing the new output.
  rmSync(manifestPath, { force: true });
  rmSync(sumsPath, { force: true });
}
await buildConsumerPack({ lite: profile === '--lite', both: profile === '--both' });
const lockBytes = readFileSync(resolve(packRoot, 'source.lock.json'));
const lock = JSON.parse(lockBytes.toString('utf8'));
if (lock.releasePolicy !== 'user-decides' || !/^\d{4}-\d{2}-\d{2}$/.test(lock.buildDate ?? ''))
  throw new Error('Invalid release policy or build date in source lock');

for (const { lite, dist, builds, manifestPath, sumsPath } of targets) {
  // Check identities and complete archives before writing any versioned copy.
  const skills = skillTargets.map(({ name, source }) => {
    const metadata = json(resolve(packRoot, 'skills', source, 'skill.json'));
    if (
      metadata.name !== source ||
      typeof metadata.version !== 'string' ||
      !semver.test(metadata.version)
    )
      throw new Error(`Invalid skill identity: ${name}`);
    const archive = resolve(builds, name + '.zip');
    const archivedMetadata = execFileSync(
      process.env.SKILLS_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
      [
        '-c',
        `import json,sys,zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
 bad=z.testzip()
 if bad: raise ValueError('Corrupt ZIP member: '+bad)
 print(json.dumps(json.loads(z.read(sys.argv[2]))))`,
        archive,
        `${name}/skill.json`,
      ],
      { encoding: 'utf8' },
    );
    const packaged = JSON.parse(archivedMetadata);
    if (packaged.name !== name || packaged.version !== metadata.version)
      throw new Error(`Archive identity mismatch: ${name}`);
    const bytes = readFileSync(archive);
    return {
      name,
      version: metadata.version,
      file: `${name}${lite && name !== 'design-requirement-canvas' ? '-lite' : ''}-${metadata.version}.zip`,
      sha256: sha256(bytes),
      bytes: bytes.length,
      archive,
    };
  });

  const archives = [...skills];
  if (lite) {
    const archive = resolve(builds, 'studio.zip');
    const data = readFileSync(archive);
    const digest = sha256(data);
    const version = digest.slice(0, 16);
    archives.push({
      name: 'studio',
      version,
      file: `studio-${version}.zip`,
      sha256: digest,
      bytes: data.length,
      archive,
    });
  }

  // Never silently replace an existing archive with different bytes under the same version.
  for (const skill of archives) {
    const target = resolve(dist, skill.file);
    if (existsSync(target) && sha256(readFileSync(target)) !== skill.sha256)
      throw new Error(`Versioned archive already exists with different content: ${skill.file}`);
  }
  for (const skill of archives) {
    const target = resolve(dist, skill.file);
    const temporary = target + '.tmp';
    try {
      copyFileSync(skill.archive, temporary);
      if (sha256(readFileSync(temporary)) !== skill.sha256)
        throw new Error(`Copy mismatch: ${skill.name}`);
      renameSync(temporary, target);
    } finally {
      rmSync(temporary, { force: true });
    }
  }
  let source = { commit: null, dirty: null };
  try {
    source = {
      commit: execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: packRoot,
        encoding: 'utf8',
      }).trim(),
      dirty: !!execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
        cwd: packRoot,
        encoding: 'utf8',
      }).trim(),
    };
  } catch {
    /* A source ZIP can be built, but cannot establish Git provenance. */
  }
  const published = archives.map(({ archive, ...entry }) => entry);
  const manifest = {
    schemaVersion: '2.0',
    profile: lite ? 'lite' : 'full',
    ...(lite ? { studio: published.at(-1) } : {}),
    releasePolicy: lock.releasePolicy,
    source,
    sourceLock: { buildDate: lock.buildDate, sha256: sha256(lockBytes) },
    packages: lock.packages.map(({ name, version, sha256, sourceCommit }) => ({
      name,
      version,
      sha256,
      sourceCommit,
    })),
    skills: published.slice(0, skills.length),
  };
  const temporaryManifest = manifestPath + '.tmp';
  try {
    writeFileSync(temporaryManifest, JSON.stringify(manifest, null, 2) + '\n');
    renameSync(temporaryManifest, manifestPath);
  } finally {
    rmSync(temporaryManifest, { force: true });
  }
  const verifier = resolve(dist, 'verify-installers.mjs');
  copyFileSync(resolve(packRoot, 'build/verify-installers.mjs'), verifier);
  writeFileSync(
    sumsPath,
    [
      ...archives.map((skill) => `${skill.sha256}  ${skill.file}`),
      `${sha256(readFileSync(manifestPath))}  release-manifest.json`,
      `${sha256(readFileSync(verifier))}  verify-installers.mjs`,
    ].join('\n') + '\n',
  );
  console.log(
    JSON.stringify({
      status: 'PASS',
      manifest: lite ? 'dist/release-lite/release-manifest.json' : 'dist/release-manifest.json',
    }),
  );
}
