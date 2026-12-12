import { deepStrictEqual } from 'node:assert';
import { readFileSync } from 'node:fs';
import { verifyDelivery, verifyRemote } from './verify-delivery.mjs';

const prior = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const { archives } = verifyDelivery('delivery');
if (![1, 2].includes(prior.schemaVersion) || !Array.isArray(prior.archives))
  throw new Error('Invalid base index');
for (const [i, entry] of prior.archives.entries()) {
  const actual = { ...archives[i] };
  if (prior.schemaVersion === 1) delete actual.releaseTag;
  deepStrictEqual(actual, entry, 'Cannot remove or replace historical deliveries: ' + entry.file);
}
const added = archives.slice(prior.schemaVersion === 1 ? 0 : prior.archives.length);
for (const entry of archives.slice(prior.archives.length)) {
  if (entry.origin !== 'packaged-build')
    throw new Error('New deliveries require verified package provenance: ' + entry.file);
}
verifyRemote(added);
console.log(`Preserved ${prior.archives.length} records. Verified ${added.length} Release assets.`);
