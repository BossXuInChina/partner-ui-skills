import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distributedSkills } from './skill-manifest.mjs';

export const ACTIVE_SKILLS = distributedSkills;
export const ARCHIVED_SKILLS = ['partner-ui-pages'];
export const SKILLS = [...ACTIVE_SKILLS, ...ARCHIVED_SKILLS, 'studio'];
export const repository = 'BossXuInChina/partner-ui-skills';
export const hashFile = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
export function validTag(tag) {
  return (
    typeof tag === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(tag) && !tag.includes('..')
  );
}
export function downloadURL(entry) {
  return `https://github.com/${repository}/releases/download/${entry.releaseTag}/${basename(entry.file)}`;
}

export function verifyDelivery(root, candidate) {
  const index = candidate ?? JSON.parse(readFileSync(resolve(root, 'index.json'), 'utf8'));
  if (index.schemaVersion !== 2 || !Array.isArray(index.archives))
    throw new Error('Invalid delivery index');
  const seen = new Set();
  for (const entry of index.archives) {
    if (
      !SKILLS.includes(entry.skill) ||
      typeof entry.version !== 'string' ||
      !/^[A-Za-z0-9][A-Za-z0-9.+_-]*$/.test(entry.version) ||
      typeof entry.file !== 'string' ||
      !entry.file.startsWith(entry.skill + '/' + entry.skill + '-') ||
      !/^[a-z0-9][a-z0-9._+-]*\.zip$/i.test(entry.file.slice(entry.skill.length + 1)) ||
      !validTag(entry.releaseTag) ||
      !/^[a-f0-9]{64}$/.test(entry.sha256) ||
      !Number.isSafeInteger(entry.bytes) ||
      entry.bytes <= 0 ||
      seen.has(basename(entry.file))
    )
      throw new Error(`Invalid delivery entry: ${entry.file}`);
    seen.add(basename(entry.file));
    if (entry.provenance) {
      if (
        !/^provenance\/[a-zA-Z0-9._/-]+$/.test(entry.provenance) ||
        entry.provenance.split('/').includes('..') ||
        !lstatSync(resolve(root, entry.provenance)).isFile()
      )
        throw new Error(`Invalid provenance: ${entry.file}`);
    }
  }
  // This directory contains release metadata only. Never allow a ZIP back in via git add -f.
  for (const path of readdirSync(root, { recursive: true }))
    if (/\.zip$/i.test(path)) throw new Error(`Unexpected local archive: ${path}`);
  return index;
}

export function releaseAssets(tag) {
  if (!validTag(tag)) throw new Error('Invalid release tag');
  const data = JSON.parse(
    execFileSync('gh', ['api', `repos/${repository}/releases/tags/${tag}`], {
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
    }),
  );
  if (data.draft || data.tag_name !== tag) throw new Error(`Expected a published release: ${tag}`);
  return new Map(data.assets.map((a) => [a.name, a]));
}

export function fetchAsset(tag, name, dir) {
  if (!validTag(tag) || !/^[a-zA-Z0-9][a-zA-Z0-9._+-]*$/.test(name))
    throw new Error('Invalid release asset');
  execFileSync('gh', ['release', 'download', tag, '-R', repository, '-p', name, '-D', dir]);
  return join(dir, name);
}

export function verifyRemote(
  entries,
  { download = false, lookup = releaseAssets, fetch = fetchAsset } = {},
) {
  const releases = new Map();
  for (const entry of entries) {
    const { releaseTag: tag, file, bytes, sha256 } = entry;
    if (!releases.has(tag)) releases.set(tag, lookup(tag));
    const name = basename(file);
    const asset = releases.get(tag).get(name);
    if (asset?.state !== 'uploaded' || asset.size !== bytes || asset.digest !== 'sha256:' + sha256)
      throw new Error(`Release asset mismatch: ${tag}/${name}`);
    if (download) {
      const tmp = mkdtempSync(join(tmpdir(), 'skills-download-'));
      try {
        const local = fetch(tag, name, tmp);
        if (lstatSync(local).size !== bytes || hashFile(local) !== sha256)
          throw new Error(`Downloaded archive mismatch: ${name}`);
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const mode = args[0]?.startsWith('--') ? args.shift() : 'index';
  if (!['index', '--remote', '--download'].includes(mode) || args.length > 1)
    throw new Error('Usage: verify-delivery.mjs [--remote|--download] [delivery-directory]');
  const root = resolve(args[0] ?? resolve(dirname(fileURLToPath(import.meta.url)), '../delivery'));
  const index = verifyDelivery(root);
  if (mode !== 'index') verifyRemote(index.archives, { download: mode === '--download' });
  console.log(JSON.stringify({ status: 'PASS', mode, archives: index.archives.length }));
}
