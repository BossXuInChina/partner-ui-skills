import ts from 'typescript';

// Public imports are the reuse boundary. The site's component list can include private helpers.
export function portalSamples(pkg) {
  const entry = pkg.manifest.exports['./floors.json'];
  const { schemaVersion, samples, images } = JSON.parse(pkg.readPackagedFile('package/' + entry.slice(2)));
  if (schemaVersion !== 1 || !samples?.length) throw Error('PORTAL_SAMPLES_SCHEMA');
  const seen = new Set();
  const media = (key) => {
    if (!images[key]?.startsWith('data:image/')) throw Error('PORTAL_SAMPLE_IMAGE: ' + key);
    return images[key];
  };
  return samples.map(({ sample, source, media: art, ...usage }) => {
    if (!/^[A-Z][a-zA-Z0-9]+$/.test(sample) || seen.has(sample)) throw Error('PORTAL_SAMPLE_ID: ' + sample);
    seen.add(sample);
    const id = 'sample-' + sample.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    const script = source.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)?.[1];
    if (!script) throw Error('PORTAL_SAMPLE_SCRIPT: ' + sample);
    const imports = ts.createSourceFile(sample + '.ts', script, ts.ScriptTarget.Latest).statements
      .filter(ts.isImportDeclaration).filter((node) => node.moduleSpecifier.text === pkg.name)
      .flatMap((node) => node.importClause.namedBindings.elements.map((item) => (item.propertyName ?? item.name).text));
    if (!imports.length) throw Error('PORTAL_SAMPLE_IMPORTS: ' + sample);
    return { ...usage, id, sample, source, imports, props: {
      image: art.image && media(art.image), images: art.images?.map(media),
    } };
  });
}

export function addSampleReferences(pkg, files, entries) {
  const index = ['# 官网楼层样板', '', '在 Studio 的官网资产中选择「楼层样板」。每项对应可复制的 Vue 单文件组件。', ''];
  for (const item of portalSamples(pkg)) {
    const { id, title, sample, source, imports, description, group, kind, guide, preview, check } = item;
    const reference = 'portal/' + id + '.md';
    files.set(reference, [
      '# ' + title, '', [group, kind, pkg.name + '@' + pkg.version].join(' · '), '', description, '', guide, '',
      '## 预览与验收', '', preview, '', check, '',
      '## ' + sample + '.vue', '', '宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。', '',
      '```vue', source.trimEnd(), '```', '',
    ].join('\n'));
    entries.push({ id, package: pkg.name, name: sample, label: title, kind: 'recipe', summary: description,
      useWhen: [guide], avoidWhen: [], reference, quickReference: reference, exampleStatus: 'source',
      searchAliases: ['楼层样板', group, kind, ...imports] });
    index.push('- [' + title + '](./' + id + '.md) · ' + group + ' · ' + kind);
  }
  files.set('portal/samples.md', index.join('\n') + '\n');
}
