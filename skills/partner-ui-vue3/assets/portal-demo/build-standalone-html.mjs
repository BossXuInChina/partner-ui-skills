import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { build } from 'vite';

const destination = resolve(process.argv[2] ?? 'dist-offline/index.html');
const result = await build({
  mode: 'standalone-html',
  base: './',
  logLevel: 'warn',
  build: {
    write: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const [bundle] = Array.isArray(result) ? result : [result];
const chunks = bundle.output.filter((file) => file.type === 'chunk');
const [script] = chunks;
if (chunks.length !== 1 || !script.isEntry || script.imports.length || script.dynamicImports.length)
  throw new Error('Expected one self-contained Vue script');

function asset(fileName) {
  const record = bundle.output.find((file) => file.fileName === fileName && file.type === 'asset');
  if (!record) throw new Error('Missing build asset: ' + fileName);
  return String(record.source);
}

const entry = asset('index.html');
const scriptTag = /<script\b[^>]*\bsrc="\.\/([^"]+)"[^>]*><\/script>/;
const styleTag = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="\.\/([^"]+)"[^>]*>/;
const stylesheet = entry.match(styleTag)?.[1];
if (entry.match(scriptTag)?.[1] !== script.fileName || !stylesheet)
  throw new Error('Expected one script and stylesheet in the Vite entry');
const html = entry
  .replace(scriptTag, () => `<script type="module">\n${script.code.replace(/<\/script/gi, '<\\/script')}\n</script>`)
  .replace(styleTag, () => `<style>\n${asset(stylesheet).replace(/<\/style/gi, '<\\/style')}\n</style>`);
await mkdir(dirname(destination), { recursive: true });
await writeFile(destination, html);
console.log('Built ' + destination);
