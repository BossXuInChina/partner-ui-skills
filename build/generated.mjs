import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { inside, json, sha256 } from './verify-lock.mjs';
import { referenceSkills } from './skill-manifest.mjs';

const manifestPath = 'build/generated-files.json';
const valid = (name) =>
  typeof name === 'string' &&
  name.length > 0 &&
  !name.startsWith('/') &&
  !name.includes('\\') &&
  !name.split('/').some((part) => part === '' || part === '.' || part === '..');

function checkedPath(root, name) {
  if (!valid(name)) throw new Error('GENERATED_PATH_INVALID: ' + name);
  const full = resolve(root, name);
  if (!inside(root, full)) throw new Error('GENERATED_PATH_ESCAPES: ' + name);
  let cur = resolve(root);
  for (const part of name.split('/')) {
    cur = resolve(cur, part);
    if (lstatSync(cur, { throwIfNoEntry: false })?.isSymbolicLink())
      throw new Error('GENERATED_SYMLINK: ' + name);
  }
  return full;
}
export function generatedManifest(files) {
  return {
    schemaVersion: 1,
    files: Object.fromEntries(
      [...files]
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([name, content]) => [name, sha256(content)]),
    ),
  };
}
// Studio files are reproducible build output. Keep their original logical paths
// and checksums in the manifest, and only the small metrics report in Git.
const studioPrefix = 'shared/gallery/';
const outputOnly = (name) =>
  name.startsWith(studioPrefix) && name !== studioPrefix + 'metrics.json';

function studioLocation(manifest) {
  const hashes = Object.entries(manifest.files).filter(([name]) => name.startsWith(studioPrefix));
  if (!hashes.length) return null;
  return '.cache/studio-' + sha256(JSON.stringify(hashes));
}

export function verifiedStudio(root, files) {
  const manifest = json(checkedPath(root, manifestPath));
  const location = studioLocation(manifest);
  for (const file of [
    'metrics.json',
    'index.html',
    'renderer.html',
    'studio-standalone.html',
    'FONT-LICENSE.txt',
  ])
    if (!location || !/^[a-f0-9]{64}$/.test(manifest.files[studioPrefix + file] ?? ''))
      throw new Error('STUDIO_MANIFEST_MISSING: ' + file);
  const directory = checkedPath(root, location);
  const expected = new Set();
  let complete = true;
  for (const [name, hash] of Object.entries(manifest.files)) {
    if (!name.startsWith(studioPrefix)) continue;
    const local = location + '/' + name.slice(studioPrefix.length);
    const path = checkedPath(root, local);
    expected.add(local);
    if (!existsSync(path)) {
      if (!files) {
        complete = false;
        continue;
      }
      const bytes = files.get(name);
      if (bytes === undefined || sha256(bytes) !== hash)
        throw new Error('GENERATED_DRIFT: ' + name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes, { flag: 'wx' });
    }
    if (sha256(readFileSync(path)) !== hash) throw new Error('STUDIO_CACHE_DRIFT: ' + name);
  }
  for (const local of managedFiles(root, location))
    if (!expected.has(local)) throw new Error('STUDIO_CACHE_DRIFT: unrecorded ' + local);
  return complete ? directory : null;
}

export function checkGenerated(root, files) {
  const manifestFile = checkedPath(root, manifestPath);
  if (!existsSync(manifestFile)) throw new Error('GENERATED_MANIFEST_MISSING');
  const recorded = json(manifestFile);
  const expected = generatedManifest(files);
  if (JSON.stringify(recorded) !== JSON.stringify(expected))
    throw new Error('GENERATED_MANIFEST_DRIFT');
  for (const [name, content] of files) {
    const file = checkedPath(root, name);
    if (outputOnly(name)) continue;
    if (!existsSync(file) || !readFileSync(file).equals(Buffer.from(content)))
      throw new Error('GENERATED_DRIFT: ' + name);
  }
  for (const prefix of [
    'shared/references',
    'shared/gallery',
    ...referenceSkills.flatMap((skill) =>
      ['quick', 'workbench', 'ai-ui', 'portal'].map((dir) => `skills/${skill}/references/${dir}`),
    ),
    'skills/partner-ui-vue3/references/task',
    'skills/partner-ui-vue3/assets/preview-runtime',
    'skills/partner-ui-vue3/scripts/preview-toolchain',
  ]) {
    for (const name of managedFiles(root, prefix))
      if (!files.has(name) || outputOnly(name))
        throw new Error('GENERATED_DRIFT: unrecorded ' + name);
  }
}
function managedFiles(root, prefix) {
  const directory = checkedPath(root, prefix);
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = prefix + '/' + entry.name;
    if (entry.isSymbolicLink()) throw new Error('GENERATED_SYMLINK: ' + name);
    return entry.isDirectory() ? managedFiles(root, name) : [name];
  });
}
export function writeGenerated(root, files) {
  const manifestFile = checkedPath(root, manifestPath);
  const previous = existsSync(manifestFile) ? json(manifestFile) : { files: {} };
  for (const [name, hash] of Object.entries(previous.files)) {
    if (files.has(name) || outputOnly(name)) continue;
    // Skip frozen partner-ui-pages legacy files rather than throwing or mutating them.
    if (name.startsWith('skills/partner-ui-pages/')) continue;
    const file = checkedPath(root, name);
    if (existsSync(file) && sha256(readFileSync(file)) !== hash)
      throw new Error('GENERATED_REMOVAL_HAS_LOCAL_CHANGES: ' + name);
    rmSync(file, { force: true });
  }
  for (const [name, content] of files) {
    const file = checkedPath(root, name);
    if (outputOnly(name)) continue;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  mkdirSync(dirname(manifestFile), { recursive: true });
  writeFileSync(manifestFile, JSON.stringify(generatedManifest(files), null, 2) + '\n');
}
