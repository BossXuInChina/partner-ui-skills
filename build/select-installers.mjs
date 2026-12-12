import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const [profile, out] = process.argv.slice(2);
const dir = profile === 'lite' ? 'dist/release-lite' : 'dist';
const manifest = JSON.parse(readFileSync(join(dir, 'release-manifest.json'), 'utf8'));
if (
  manifest.profile !== profile ||
  manifest.source.dirty !== false ||
  manifest.source.commit !== process.env.GITHUB_SHA ||
  !process.env.GITHUB_SHA
)
  throw new Error('Expected a clean build of the selected commit and profile');
execFileSync(process.execPath, ['build/verify-installers.mjs', dir], { stdio: 'inherit' });
mkdirSync(out);
const archives = manifest.skills.concat(manifest.studio ?? []);
for (const file of [
  ...archives.map((a) => a.file),
  'release-manifest.json',
  'SHA256SUMS',
  'verify-installers.mjs',
])
  copyFileSync(join(dir, file), join(out, file));
