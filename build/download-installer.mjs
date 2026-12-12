import { constants, copyFileSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { fetchAsset, hashFile, verifyDelivery } from './verify-delivery.mjs';

const [name, target = '.'] = process.argv.slice(2);
const index = verifyDelivery(fileURLToPath(new URL('../delivery/', import.meta.url)));
const entry = index.archives.find((item) => basename(item.file) === name);
if (!entry) throw new Error('Specify an exact ZIP filename from delivery/index.json');
const dir = mkdtempSync(join(tmpdir(), 'skills-'));
try {
  const file = fetchAsset(entry.releaseTag, name, dir);
  if (statSync(file).size !== entry.bytes || hashFile(file) !== entry.sha256)
    throw new Error('Checksum mismatch: ' + name);
  copyFileSync(file, join(target, name), constants.COPYFILE_EXCL);
  console.log('Verified', name, entry.sha256);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
