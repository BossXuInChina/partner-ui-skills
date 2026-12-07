import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve, relative, dirname } from 'node:path';
import { build } from 'esbuild';
import { compileScript, compileStyle, parse } from 'vue/compiler-sfc';
import { buildComponentContracts } from './component-contracts.mjs';
import { loadPinnedPackages } from './verify-lock.mjs';
import { createRequire } from 'node:module';
import { installedAssets, singleTinyRobot } from '../shared/runtime/build-prototype.mjs';

const hash = (value) => createHash('sha256').update(value).digest('hex');
const filesIn = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesIn(resolve(dir, e.name)) : [resolve(dir, e.name)],
  );

const PORTAL_FLOORS = [
  ['portal-hero', 'PortalHero', '官网主视觉横幅', '官网首屏主视觉横幅与行动入口楼层。'],
  ['portal-page-banner', 'PortalPageBanner', '官网栏目横幅', '二级频道页顶部标题、描述与视觉横幅。'],
  ['portal-sub-banner', 'PortalSubBanner', '官网子页横幅', '详情页或子栏目顶部紧凑横幅。'],
  ['portal-quick-links', 'PortalQuickLinks', '官网快捷入口', '多列图标卡片快捷导流楼层。'],
  ['portal-floor', 'PortalFloor', '官网标准楼层容器', '统一承载官网楼层标题、副标题与内容栅格。'],
  ['portal-spotlight', 'PortalSpotlight', '官网推荐内容', '精选方案与焦点内容图文推荐楼层。'],
  ['portal-media-row', 'PortalMediaRow', '官网媒体列表项', '课程、资讯或活动媒体卡片列表行。'],
  ['portal-meta-list', 'PortalMetaList', '官网元信息列表', '时间、地点、状态等键值元信息列表。'],
  ['portal-flow-row', 'PortalFlowRow', '官网流程节点', '多步骤入驻/认证/申请流程指引行。'],
  ['portal-date-strip', 'PortalDateStrip', '官网活动周历', '按日期横向切换的活动日历条。'],
  ['portal-filter-panel', 'PortalFilterPanel', '官网筛选楼层', '官网列表页多维分类筛选面板。'],
  ['portal-search-banner', 'PortalSearchBanner', '官网搜索横幅', '带搜索框与热门词的栏目横幅。'],
  ['portal-link-sections', 'PortalLinkSections', '官网分组链接', '多栏分组文档与工具链接导航区。'],
  ['portal-site-layout', 'PortalSiteLayout', '官网页面壳', '包含顶部导航与标准页脚的官网整体页面框架。'],
  ['portal-site-footer', 'PortalSiteFooter', '官网页脚', '华为伙伴官网标准页脚与链接区。'],
];

// The SFC shell is a local port of Workbench Studio. Compile it with the same Vue
// compiler already used for the release's portable examples.
function studioSources(root, fontLoader) {
  return {
    name: 'studio-sources',
    setup(builder) {
      builder.onLoad({ filter: /\.(?:ttf|webp)$/ }, ({ path }) => {
        const local = relative(resolve(root, 'gallery'), realpathSync(path)).replaceAll('\\', '/');
        if (!local.startsWith('fonts/') && !local.startsWith('media/')) return;
        return {
          contents: readFileSync(path),
          loader: path.endsWith('.ttf') ? fontLoader : 'dataurl',
        };
      });
      builder.onResolve({ filter: /^studio-sfc-css:/ }, ({ path }) => ({
        path: path.slice('studio-sfc-css:'.length),
        namespace: 'studio-sfc-css',
      }));
      const styles = new Map();
      builder.onLoad({ filter: /.*/, namespace: 'studio-sfc-css' }, ({ path }) => ({
        contents: styles.get(path),
        loader: 'css',
      }));
      builder.onLoad({ filter: /\.vue$/ }, ({ path }) => {
        const filename = relative(root, path).replaceAll('\\', '/');
        const id = 'data-v-' + hash(filename).slice(0, 8);
        const { descriptor, errors } = parse(readFileSync(path, 'utf8'), { filename });
        if (errors.length) throw new Error(filename + ' ' + errors.join(' '));
        const script = compileScript(descriptor, {
          id,
          inlineTemplate: true,
          genDefaultAs: 'studioComponent',
        }).content;
        const scoped = descriptor.styles.some((style) => style.scoped);
        styles.set(
          filename,
          descriptor.styles.map((style) => {
            const result = compileStyle({ source: style.content, filename, id, scoped: style.scoped });
            if (result.errors.length) throw new Error(filename + ' ' + result.errors.join(' '));
            return result.code;
          }).join('\n'),
        );
        return {
          contents: [
            descriptor.styles.length ? `import "studio-sfc-css:${filename}";` : '',
            script,
            scoped ? `studioComponent.__scopeId = "${id}";` : '',
            'export default studioComponent;',
          ].join('\n'),
          loader: 'js',
          resolveDir: dirname(path),
          watchFiles: [path],
        };
      });
    },
  };
}

export async function buildGallery({ root, lock, packages, componentContracts, outDir }) {
  const actual = loadPinnedPackages(root);
  if (
    JSON.stringify(lock) !== JSON.stringify(actual.lock) ||
    JSON.stringify(packages) !== JSON.stringify(actual.packages)
  )
    throw Error('GALLERY_LOCK_IDENTITY_MISMATCH');

  const contracts = (componentContracts ?? buildComponentContracts(root, packages)).components;
  const catalog = [];
  const examples = new Map();

  for (const pkg of packages) {
    if (pkg.name === 'huawei-partner-portal-ui') {
      for (const [id, exportName, label, summary] of PORTAL_FLOORS) {
        catalog.push({
          id,
          source: pkg.name,
          version: pkg.version,
          commit: pkg.sourceCommit,
          buildDate: lock.buildDate,
          qualification: {
            channel: 'stable',
            developmentEligible: true,
            stableEligible: true,
            targetProductionEligible: false,
            status: { maturity: 'approved', deliveryEligibility: 'stable' },
          },
          label,
          kind: 'floor',
          summary,
          publicImport: { moduleName: pkg.name, exportName },
          props: {},
          contract: contracts[exportName],
          useWhen: [summary],
          avoidWhen: [],
          rules: ['按顺序加载 @workbench/ui-vue3/styles.css 与 huawei-partner-portal-ui/styles.css'],
          cases: [],
          caseCoverage: null,
          usage: null,
          unsupported: [],
          preview: true,
          previewTitle: label,
          previewBoundary: 'Portal 消费级楼层实时渲染',
          exampleCode: null,
        });
      }
      continue;
    }

    for (const [id, asset] of Object.entries(pkg.metadata.components?.assets ?? {})) {
      if (!asset.publicImport?.exportName) continue;
      const usage = pkg.metadata.usage?.assets?.[id];
      const candidate = usage?.usageExamples?.find(
        (e) => e.portability === 'portable' && typeof e.code === 'string',
      );
      let preview = false;
      if (
        candidate &&
        candidate.source?.codeSha256 === 'sha256:' + hash(candidate.code) &&
        (candidate.imports ?? []).every((i) =>
          [
            'vue',
            '@workbench/ui-vue3',
            'huawei-partner-ai-ui',
            'huawei-partner-ai-ui/parts',
            'huawei-partner-ai-ui/genui',
            'huawei-partner-portal-ui',
          ].includes(i),
        )
      ) {
        try {
          const { descriptor, errors } = parse(candidate.code, {
            filename: id + '.vue',
          });
          if (
            errors.length ||
            descriptor.styles.length ||
            descriptor.script ||
            !descriptor.scriptSetup ||
            !descriptor.template
          )
            throw Error('unsupported SFC');
          const compiled = compileScript(descriptor, {
            id: hash(id).slice(0, 8),
            inlineTemplate: true,
          });
          examples.set(id, compiled.content);
          preview = true;
        } catch {
          /* Live curated fallback handles interactive preview. */
        }
      }
      catalog.push({
        id,
        source: pkg.name,
        version: pkg.version,
        commit: pkg.sourceCommit,
        buildDate: lock.buildDate,
        qualification: {
          channel: pkg.metadata.release?.channel ?? 'stable',
          developmentEligible: pkg.metadata.release?.developmentEligible ?? true,
          stableEligible: pkg.metadata.release?.stableEligible ?? true,
          targetProductionEligible: pkg.metadata.release?.targetProductionEligible ?? false,
          status: asset.status ?? null,
        },
        label: asset.label ?? id,
        kind: asset.kind ?? asset.group ?? 'component',
        summary: asset.summary ?? null,
        publicImport: asset.publicImport,
        props: asset.props ?? {},
        contract: contracts[asset.publicImport.exportName],
        events: asset.events ?? [],
        eventDetails: asset.eventDetails ?? {},
        slots: asset.slots ?? [],
        slotDetails: asset.slotDetails ?? {},
        slotPatterns: asset.slotPatterns ?? [],
        family: asset.family ?? [],
        useWhen: asset.useWhen ?? [],
        avoidWhen: asset.avoidWhen ?? [],
        rules: asset.rules ?? [],
        cases: asset.cases ?? usage?.variants?.cases ?? [],
        caseCoverage: asset.caseCoverage ?? usage?.variants ?? null,
        usage: usage?.usage ?? null,
        unsupported: asset.unsupported ?? [],
        preview: preview || Boolean(asset.publicImport?.exportName),
        previewTitle: candidate?.title ?? asset.label ?? id,
        previewBoundary: candidate?.dataBoundary ?? null,
        exampleCode: candidate?.code ?? null,
      });
    }
  }

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const require = createRequire(resolve(root, 'package.json'));
  const aiRoot = dirname(dirname(require.resolve('huawei-partner-ai-ui/styles.css')));
  const robot = {
    root: dirname(require.resolve('@opentiny/tiny-robot/package.json')),
    entry: require.resolve('@opentiny/tiny-robot'),
  };
  const entry = resolve(root, 'gallery/app.js');

  const createVirtualPlugin = (eager) => ({
    name: 'gallery-data',
    setup(b) {
      b.onResolve({ filter: /^gallery:catalog$/ }, () => ({
        path: 'catalog',
        namespace: 'gallery',
      }));
      b.onResolve({ filter: /^gallery:examples$/ }, () => ({
        path: 'examples',
        namespace: 'gallery',
      }));
      b.onResolve({ filter: /^gallery-example:/ }, (args) => ({
        path: args.path.slice(16),
        namespace: 'gallery-example',
      }));
      b.onLoad({ filter: /.*/, namespace: 'gallery' }, (args) => {
        if (args.path === 'catalog') {
          return { contents: `export default ${JSON.stringify(catalog)}`, loader: 'js', resolveDir: root };
        }
        const keys = [...examples.keys()];
        if (eager) {
          const imports = keys
            .map((id, idx) => `import * as ex_${idx} from ${JSON.stringify('gallery-example:' + id)};`)
            .join('\n');
          const map = keys
            .map((id, idx) => `${JSON.stringify(id)}: () => Promise.resolve(ex_${idx})`)
            .join(',');
          return { contents: `${imports}\nexport default {${map}};`, loader: 'js', resolveDir: root };
        }
        return {
          contents: `export default {${keys.map((id) => `${JSON.stringify(id)}:()=>import(${JSON.stringify('gallery-example:' + id)})`).join(',')}}`,
          loader: 'js',
          resolveDir: root,
        };
      });
      b.onLoad({ filter: /.*/, namespace: 'gallery-example' }, (args) => ({
        contents: examples.get(args.path),
        loader: 'js',
        resolveDir: root,
      }));
    },
  });

  // 1. Multi-file split ESM build (for local server `serve_studio.mjs`)
  const result = await build({
    absWorkingDir: root,
    entryPoints: [entry],
    outdir: resolve(outDir, 'assets'),
    bundle: true,
    splitting: true,
    format: 'esm',
    platform: 'browser',
    charset: 'utf8',
    minify: true,
    metafile: true,
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
    plugins: [studioSources(root, 'file'), createVirtualPlugin(false), singleTinyRobot(robot), installedAssets(root, aiRoot)],
    assetNames: '[name]-[hash]',
    entryNames: '[name]-[hash]',
    chunkNames: 'chunk-[hash]',
    loader: {
      '.png': 'dataurl',
      '.ttf': 'file',
      '.webp': 'dataurl',
      '.woff2': 'file',
      '.woff': 'file',
      '.svg': 'dataurl',
    },
  });

  const outputs = Object.entries(result.metafile.outputs);
  const main = outputs.find(
    ([, v]) =>
      v.entryPoint === relative(root, entry) ||
      v.entryPoint === relative(process.cwd(), entry) ||
      resolve(root, v.entryPoint ?? '') === entry,
  );
  if (!main) throw Error('GALLERY_ENTRY_MISSING');
  const mainPath = 'assets/' + main[0].split('/').at(-1);
  const css = main[1].cssBundle ? 'assets/' + main[1].cssBundle.split('/').at(-1) : null;
  for (const [file, mode, title] of [
    ['index.html', 'host', 'Partner UI Consumer Studio'],
    ['renderer.html', 'renderer', 'Partner UI · 整页预览'],
  ]) {
    writeFileSync(
      resolve(outDir, file),
      `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>${title}</title>${css ? `<link rel="stylesheet" href="./${css}">` : ''}</head><body><div id="app"></div><script>window.__PUI_STUDIO_MODE__ = '${mode}';</script><script type="module" src="./${mainPath}"></script></body></html>\n`,
    );
  }

  // 2. Self-contained single-HTML build (for OctoAgent sidebar & offline file://)
  const singleResult = await build({
    absWorkingDir: root,
    entryPoints: [entry],
    bundle: true,
    splitting: false,
    format: 'iife',
    platform: 'browser',
    charset: 'utf8',
    minify: true,
    write: false,
    outfile: 'studio-standalone.js',
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
    plugins: [studioSources(root, 'dataurl'), createVirtualPlugin(true), singleTinyRobot(robot), installedAssets(root, aiRoot)],
    loader: {
      '.png': 'dataurl',
      '.ttf': 'dataurl',
      '.webp': 'dataurl',
      '.svg': 'dataurl',
      '.woff2': 'dataurl',
      '.woff': 'dataurl',
    },
  });

  const singleJs = singleResult.outputFiles.find((f) => f.path.endsWith('.js'))?.text ?? '';
  const singleCss = singleResult.outputFiles.find((f) => f.path.endsWith('.css'))?.text ?? '';
  if (!singleJs || !singleCss) throw Error('GALLERY_STANDALONE_PAYLOAD_MISSING');
  const encodedPayloads = JSON.stringify(
    [singleCss, singleJs].map((value) => gzipSync(value, { level: 9 }).toString('base64')),
  );
  const fontLicense = readFileSync(resolve(root, 'gallery/fonts/LICENSE.txt'));
  writeFileSync(resolve(outDir, 'FONT-LICENSE.txt'), fontLicense);
  const fontNotice = fontLicense.toString('utf8')
    .replaceAll('\0', '')
    .replaceAll('-->', '—>')
    .split(/\r?\n/).map((line) => line.trimEnd()).join('\n').trim();
  writeFileSync(
    resolve(outDir, 'studio-standalone.html'),
    `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Partner UI Consumer Studio（离线单文件版）</title><!-- ${fontNotice} --></head><body><div id="app"></div><script>
(async () => {
  const [css, js] = await Promise.all(${encodedPayloads}.map(async value => {
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(value) : Uint8Array.from(atob(value), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).text();
  }));
  const styleEnd = '<' + '/style>';
  const scriptEnd = '<' + '/script>';
  window.__PUI_STUDIO_MODE__ = 'host';
  let frameDocument;
  window.__PUI_STUDIO_FRAME__ = () => frameDocument ??= '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
    css.replaceAll(/<[/]style/gi, '<\\/style') + styleEnd +
    '</head><body><div id="app"></div><script>window.__PUI_STUDIO_MODE__ = "renderer";' +
    js.replaceAll(/<[/]script/gi, '<\\/script') + scriptEnd + '</body></html>';
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  const script = document.createElement('script');
  script.textContent = js;
  document.body.append(script);
})();
</script></body></html>\n`,
  );

  const files = filesIn(outDir).sort();
  const totalBytes = files.reduce((n, f) => n + statSync(f).size, 0);
  const initialSet = new Set([
    resolve(outDir, 'index.html'),
    resolve(outDir, mainPath),
    ...(css ? [resolve(outDir, css)] : []),
  ]);
  const visit = (key) => {
    const meta = result.metafile.outputs[key];
    if (!meta) return;
    for (const imp of meta.imports ?? [])
      if (imp.kind !== 'dynamic-import' && !imp.external) {
        const path = resolve(root, imp.path);
        if (!initialSet.has(path)) {
          initialSet.add(path);
          visit(imp.path);
        }
      }
  };
  visit(main[0]);
  if (main[1].cssBundle) visit(main[1].cssBundle);
  const initialBytes = [...initialSet].reduce(
    (n, f) => n + (files.includes(f) ? statSync(f).size : 0),
    0,
  );
  const inputs = Object.keys(result.metafile.inputs).map((name) => name.replaceAll('\\', '/'));
  const copies = (name) =>
    new Set(
      inputs
        .filter((path) => path.includes('node_modules/' + name + '/'))
        .map((path) =>
          path.slice(
            0,
            path.indexOf('node_modules/' + name + '/') + ('node_modules/' + name + '/').length,
          ),
        ),
    ).size;
  const vue = JSON.parse(
    readFileSync(createRequire(resolve(root, 'package.json')).resolve('vue/package.json'), 'utf8'),
  );
  const runtime = {
    version: vue.version,
    vueCopies: copies('vue'),
    coreCopies: copies('@vue/runtime-core'),
    domCopies: copies('@vue/runtime-dom'),
  };
  if (
    Object.values(runtime)
      .slice(1)
      .some((count) => count !== 1)
  )
    throw Error('GALLERY_SINGLE_VUE_REQUIRED');

  return {
    files,
    metrics: {
      entries: catalog.length,
      previews: catalog.filter((a) => a.preview).length,
      compiledExamples: examples.size,
      standaloneBytes: statSync(resolve(outDir, 'studio-standalone.html')).size,
      initialBytes,
      dynamicBytes: totalBytes - initialBytes,
      totalBytes,
      runtime,
    },
  };
}
