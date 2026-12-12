// Publishing and indexing are separate operations. Only an already published,
// downloadable Release may become a permanent entry in the source repository.
import {
  constants,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  ACTIVE_SKILLS,
  downloadURL,
  fetchAsset,
  hashFile,
  repository,
  validTag,
  verifyDelivery,
  verifyRemote,
} from './verify-delivery.mjs';

const metadataFiles = ['release-manifest.json', 'SHA256SUMS', 'verify-installers.mjs'];

function readManifest(input) {
  const manifest = JSON.parse(readFileSync(join(input, 'release-manifest.json'), 'utf8'));
  if (!/^[a-f0-9]{40}$/.test(manifest.source?.commit ?? '') || manifest.source.dirty !== false)
    throw new Error('Archive requires a clean, identified source commit');
  if (
    !Array.isArray(manifest.skills) ||
    manifest.skills.length !== ACTIVE_SKILLS.length ||
    !ACTIVE_SKILLS.every((name) => manifest.skills.some((item) => item.name === name))
  )
    throw new Error('Release manifest must contain exactly the four active skills');
  const lite = manifest.profile === 'lite';
  if (!['full', 'lite'].includes(manifest.profile) || lite !== !!manifest.studio)
    throw new Error('Unexpected release profile or Studio archive');
  const items = [...manifest.skills];
  if (lite) {
    if (
      manifest.studio.name !== 'studio' ||
      manifest.studio.version !== manifest.studio.sha256.slice(0, 16)
    )
      throw new Error('Invalid Studio identity');
    items.push(manifest.studio);
  }
  for (const item of items) {
    const { name, version, file, bytes, sha256 } = item;
    const suffix = lite && !['studio', 'design-requirement-canvas'].includes(name) ? '-lite' : '';
    if (
      typeof version !== 'string' ||
      !/^[0-9A-Za-z][0-9A-Za-z.+-]*$/.test(version) ||
      file !== `${name}${suffix}-${version}.zip` ||
      !Number.isSafeInteger(bytes) ||
      bytes <= 0 ||
      !/^[a-f0-9]{64}$/.test(sha256)
    )
      throw new Error(`Invalid skill identity: ${name}`);
  }
  return { items, source: manifest.source.commit, profile: manifest.profile };
}

function verifyInput(input, items) {
  const checksums = new Map();
  for (const line of readFileSync(join(input, 'SHA256SUMS'), 'utf8').trim().split(/\r?\n/)) {
    const match = /^([a-f0-9]{64})  ([A-Za-z0-9][A-Za-z0-9._+-]*)$/.exec(line);
    if (!match || checksums.has(match[2])) throw new Error('Invalid SHA256SUMS');
    checksums.set(match[2], match[1]);
  }
  const expected = [...items.map((x) => x.file), 'release-manifest.json', 'verify-installers.mjs'];
  if (checksums.size !== expected.length || expected.some((file) => !checksums.has(file)))
    throw new Error('SHA256SUMS does not match release manifest');
  for (const file of expected)
    if (hashFile(join(input, file)) !== checksums.get(file))
      throw new Error(`Checksum mismatch: ${file}`);
  for (const item of items) {
    if (
      item.sha256 !== checksums.get(item.file) ||
      readFileSync(join(input, item.file)).length !== item.bytes
    )
      throw new Error(`Manifest mismatch: ${item.file}`);
  }
  execFileSync(
    process.env.SKILLS_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    [
      '-c',
      `import json,sys,zipfile,pathlib
for item in json.loads(sys.argv[1]):
 name=item['name']
 with zipfile.ZipFile(item['file']) as z:
  for path in z.namelist():
   if not path.startswith(name+'/') or '..' in pathlib.PurePosixPath(path).parts or chr(92) in path:
    raise ValueError('Invalid archive path: '+path)
  bad=z.testzip()
  if bad: raise ValueError('Corrupt ZIP member: '+bad)
  if name=='studio':
   for f in ['index.html','studio-standalone.html','FONT-LICENSE.txt']: z.getinfo('studio/'+f)
  else:
   z.getinfo(name+'/SKILL.md')
   identity=json.loads(z.read(name+'/skill.json'))
   if identity['name'] != name or identity['version'] != item['version']:
    raise ValueError('Archive identity mismatch: '+name)`,
      JSON.stringify(items),
    ],
    { cwd: input },
  );
}

export function planDelivery(input, root, tag) {
  if (!validTag(tag)) throw new Error('Invalid release tag');
  const index = verifyDelivery(root);
  const { items, source, profile } = readManifest(input);
  verifyInput(input, items);
  const metadataDir = `provenance/${source}/${profile}`;
  const additions = [];
  const entries = items.map((item) => {
    const file = item.name + '/' + item.file;
    const previous = index.archives.find((x) => x.file === file);
    if (previous) {
      if (
        previous.sha256 !== item.sha256 ||
        previous.bytes !== item.bytes ||
        previous.version !== item.version
      )
        throw new Error(`Version already exists with different content: ${file}`);
      return previous;
    }
    const entry = {
      skill: item.name,
      version: item.version,
      file,
      bytes: item.bytes,
      sha256: item.sha256,
      origin: 'packaged-build',
      provenance: metadataDir + '/release-manifest.json',
      releaseTag: tag,
    };
    additions.push(entry);
    return entry;
  });
  if (additions.length && index.archives.some((x) => x.releaseTag === tag))
    throw new Error('Choose a new release tag for new assets');
  return { index, metadataDir, entries, additions, source, profile };
}

// Upload only the delta. The manifest covers the complete set, including unchanged
// installers; the release notes link directly to the original assets.
export function stageDelivery(input, root, tag, output) {
  const plan = planDelivery(input, root, tag);
  const { entries, additions, source, profile } = plan;
  if (!additions.length) return { source, added: 0, files: [] };
  const files = [...metadataFiles, ...additions.map((entry) => basename(entry.file))];
  mkdirSync(output);
  for (const file of files)
    copyFileSync(join(input, file), join(output, file), constants.COPYFILE_EXCL);
  const notes = [
    `Skill 安装包 · ${profile} · ${source}`,
    '',
    '以下链接包含本批全部文件，未变化的包沿用原下载地址。下载各包和校验文件后运行 `node verify-installers.mjs`。',
    '',
    ...entries.map((entry) => `- [${basename(entry.file)}](${downloadURL(entry)})`),
  ];
  writeFileSync(join(output, 'NOTES.md'), notes.join('\n') + '\n');
  return {
    source,
    added: additions.length,
    files,
    reused: entries.filter((x) => !additions.includes(x)),
  };
}

export function archiveDelivery(input, root, tag, remote = verifyRemote) {
  const { index, entries, additions, metadataDir, source } = planDelivery(input, root, tag);
  remote(entries);
  const created = [];
  const temporary = join(root, `.index-${randomUUID()}.tmp`);
  try {
    mkdirSync(join(root, metadataDir), { recursive: true });
    for (const file of metadataFiles) {
      const target = join(root, metadataDir, file);
      if (existsSync(target)) {
        if (hashFile(target) !== hashFile(join(input, file)))
          throw new Error(`Provenance conflict: ${file}`);
      } else {
        copyFileSync(join(input, file), target, constants.COPYFILE_EXCL);
        created.push(target);
      }
    }
    index.archives.push(...additions);
    verifyDelivery(root, index);
    writeFileSync(temporary, JSON.stringify(index, null, 2) + '\n', { flag: 'wx' });
    renameSync(temporary, join(root, 'index.json'));
  } catch (error) {
    for (const file of created.reverse()) rmSync(file, { force: true });
    throw error;
  } finally {
    rmSync(temporary, { force: true });
  }
  return { status: 'PASS', added: additions.length, total: index.archives.length, source };
}

function importRelease(tag, root) {
  const input = mkdtempSync(join(tmpdir(), 'skill-release-'));
  try {
    for (const file of metadataFiles) fetchAsset(tag, file, input);
    const { items } = readManifest(input);
    const { archives } = verifyDelivery(root);
    for (const item of items) {
      const existing = archives.find((x) => x.file === item.name + '/' + item.file);
      fetchAsset(existing?.releaseTag ?? tag, item.file, input);
    }
    return archiveDelivery(input, root, tag);
  } finally {
    rmSync(input, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const base = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const root = join(base, 'delivery');
  const [mode, tag, dir, ...other] = process.argv.slice(2);
  if (['--stage', '--draft'].includes(mode) && validTag(tag) && dir && !other.length) {
    const output = join(base, 'dist', 'publish', tag);
    mkdirSync(dirname(output), { recursive: true });
    const plan = stageDelivery(resolve(dir), root, tag, output);
    if (mode === '--draft' && plan.added) {
      if (
        !process.env.GITHUB_SHA ||
        plan.source !== process.env.GITHUB_SHA ||
        process.env.GITHUB_REF !== 'refs/heads/main' ||
        process.env.GITHUB_REPOSITORY !== repository
      )
        throw new Error('Create drafts only from the verified main workflow');
      verifyRemote(plan.reused);
      execFileSync(
        'gh',
        [
          'release',
          'create',
          tag,
          '-R',
          repository,
          '--draft',
          '--target',
          plan.source,
          '--title',
          tag,
          '--notes-file',
          join(output, 'NOTES.md'),
          ...plan.files.map((file) => join(output, file)),
        ],
        { stdio: 'inherit' },
      );
    }
    console.log(JSON.stringify(plan));
  } else if (validTag(mode) && !tag) {
    console.log(JSON.stringify(importRelease(mode, root)));
  } else throw new Error('Usage: archive-delivery.mjs <published-tag> | --stage <new-tag> <input>');
}
