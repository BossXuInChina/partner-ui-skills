import { portalSamples } from './portal-samples.mjs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'fflate';
import { mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve, relative, dirname, basename } from 'node:path';
import { build } from 'esbuild';
import postcss from 'postcss';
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
  ['portal-floor-tabs', 'PortalFloorTabs', '楼层页签', '切换业务栏目，窄屏时在页签条内滚动。'],
  ['portal-tier-cards', 'PortalTierCards', '等级卡片', '并列展示各等级标准，按需联动权益对比。'],
  ['portal-text-action', 'PortalTextAction', '文字操作', '用于卡片详情或资料下载，保留链接语义。'],
  ['portal-search-field', 'PortalSearchField', '搜索输入框', '适用于官网全站或局部搜索。'],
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

function releaseFile(pkg, subpath) {
  const entry = pkg.manifest.exports[subpath];
  const target = typeof entry === 'string' ? entry : (entry?.import ?? entry?.default);
  if (!target?.startsWith('./')) throw Error(`Missing Foundation export ${pkg.name}/${subpath}`);
  return 'package/' + target.slice(2);
}

const tokenSections = {
  color: 'colors', typography: 'typography', spacing: 'spacing', layout: 'spacing',
  radius: 'radius', shadow: 'radius', icon: 'icons', asset: 'spacing',
};

function tokenGroup(domain, name) {
  if (domain === 'color') {
    if (/(?:brand|accent|link)/.test(name)) return '品牌与强调';
    if (/(?:text|icon|muted|placeholder)/.test(name)) return '文字与图标';
    if (/(?:bg|surface|fill|overlay|scrim)/.test(name)) return '背景与填充';
    if (/(?:border|divider)/.test(name)) return '边框与分隔线';
    return '功能色';
  }
  return {
    typography: '字体与字阶', spacing: '尺寸与间距', layout: '页面布局',
    radius: '圆角', shadow: '阴影', icon: '图标尺寸', asset: '组件取值',
  }[domain];
}

function foundationToken(key, domain, variables, source) {
  return { key, label: key, domain, section: tokenSections[domain], group: tokenGroup(domain, key), variables, source };
}

function cssTokenDomain(name, value) {
  if (/radius/.test(name)) return 'radius';
  if (/(?:shadow|elevation)$/.test(name)) return 'shadow';
  if (/(?:font|letter-spacing)|-(?:line|weight)$/.test(name) ||
    /(?:text|title|body|caption|heading|label|placeholder|subtitle)-size$/.test(name)) return 'typography';
  if (/^(?:#|rgba?\(|hsla?\(|color-mix\(|(?:linear|radial)-gradient\(|transparent$)/i.test(value) ||
    /(?:color|bg|text|muted|accent|border|divider|fill|scrim|gradient)$/.test(name) ||
    name.startsWith('--partner-ai-color-')) return 'color';
  if (/icon.*(?:size|width|height)$/.test(name)) return 'icon';
  return 'spacing';
}

const releaseCss = (pkg) => pkg.readPackagedFile(releaseFile(pkg, './styles.css')).toString('utf8');

function cssFoundation(styles, source, isBase, isDark, domainFor) {
  const css = postcss.parse(styles, { from: source });
  const base = new Map();
  const dark = new Map();
  const responsive = new Map();
  css.walkDecls(/^--/, (decl) => {
    const { prop, value, parent } = decl;
    if (parent.type !== 'rule') return;
    const selectors = parent.selectors;
    const media = parent.parent.type === 'atrule' && parent.parent.name === 'media';
    if (selectors.some((selector) => isBase(selector, prop))) {
      if (media) {
        const items = responsive.get(prop) ?? [];
        items.push({ media: parent.parent.params, value });
        responsive.set(prop, items);
      } else if (parent.parent.type === 'root') base.set(prop, value);
    }
    if (parent.parent.type === 'root' && selectors.some((selector) => isDark(selector, prop)))
      dark.set(prop, value);
  });
  return [...base].map(([name, light]) => foundationToken(
    name, domainFor(name, light), [{ name, light, dark: dark.get(name) ?? light, responsive: responsive.get(name) }], source,
  ));
}

function buildFoundation(packages) {
  const [workbench, ai, portal] = ['@workbench/ui-vue3', 'huawei-partner-ai-ui', 'huawei-partner-portal-ui']
    .map((name) => packages.find((pkg) => pkg.name === name));
  const wbTokens = Object.values(workbench.metadata.tokens.tokens).map((record) => ({
    ...foundationToken(record.foundationKey, record.domain, record.cssVariables.map(({ name, values }) => (
      { name, light: values.light, dark: values.dark }
    )), '@workbench/ui-vue3/tokens.json'),
    colors: record.kind === 'themed-color' ? { light: record.light.color, dark: record.dark.color } : undefined,
    fontFamily: record.kind === 'font-family-contract'
      ? { designName: record.designName, platformFallback: record.platformFallback } : undefined,
  }));
  const wbValues = new Map(wbTokens.flatMap((record) => record.variables.map((variable) =>
    [variable.name, { variable, domain: record.domain, source: record.source }])));
  const groups = {
    system: '系统图标', status: '状态图标', file: '文件图标', empty: '空状态图标', pedestal: '底托图标',
    panel: '面板', message: '消息', composer: '输入区', history: '历史会话', business: '业务', welcome: '欢迎页',
  };
  const wbIcons = workbench.metadata.icons.icons.map((icon) => ({
    key: `icon:${icon.family}:${icon.key}`,
    name: icon.components[0].props.name,
    label: icon.displayName,
    alias: icon.alias,
    section: 'icons',
    group: groups[icon.family],
    component: icon.components[0].publicImport.exportName,
    size: icon.exported,
    source: '@workbench/ui-vue3/icons.json',
  }));

  const aiScope = ['.partner-ai', '.partner-ai-card-theme', '.partner-assistant-host', '.partner-ai-tooltip-content', '.ai-toast'];
  const aiTokens = cssFoundation(releaseCss(ai), ai.name + '/styles.css',
    (selector, name) => name.startsWith('--partner-ai-') && aiScope.includes(selector),
    (selector, name) => name.startsWith('--partner-ai-') &&
      /^(?:\[data-wb-theme=dark\]\s+\.partner-ai|\.partner-ai(?:-card-theme)?\[data-wb-theme=dark\])$/.test(selector),
    cssTokenDomain,
  );
  const manifestFile = releaseFile(ai, './assets/icons/manifest.json');
  const aiManifest = JSON.parse(ai.readPackagedFile(manifestFile).toString('utf8'));
  if (aiManifest.packageName !== ai.name || aiManifest.version !== ai.version)
    throw Error('AI Foundation icon manifest identity mismatch');
  const aiIcons = aiManifest.icons.map((icon) => {
    const svg = ai.readPackagedFile(dirname(manifestFile) + '/' + icon.assetFile).toString('utf8');
    const viewBox = svg.match(/\bviewBox="([^"]+)"/)?.[1];
    const [, , width, height] = viewBox?.split(/\s+/).map(Number) ?? [];
    return {
      key: 'icon:' + icon.key,
      name: icon.key,
      label: icon.key,
      section: 'icons',
      group: groups[icon.category],
      size: width && height ? { width, height } : null,
      mask: icon.color === 'inherit',
      image: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'),
      source: ai.name + '/assets/icons/' + icon.assetFile,
    };
  });

  const profileSource = '@workbench/ui-vue3/profiles/portal.json';
  const profile = JSON.parse(workbench.readPackagedFile(releaseFile(workbench, './profiles/portal.json')).toString('utf8'));
  const portalStyles = releaseCss(portal);
  const portalTokens = [
    ...profile.variables.map(({ variable: name, domain, value: light, lightOnly, workbench: base }) =>
      foundationToken(name, domain === 'asset' && name.endsWith('-radius') ? 'radius' : domain,
        [{ name, light, dark: lightOnly ? (wbValues.get(name)?.variable.dark ?? base) : light }], profileSource)),
    ...cssFoundation(portalStyles, portal.name + '/styles.css', (selector) => selector === '.pt-site', () => false, () => 'layout'),
  ];
  const portalOverrides = new Set(portalTokens.map((record) => record.key));
  const inheritedNames = new Set([...portalStyles.matchAll(/var\((--wb-[a-z0-9-]+)/g)].map(([, name]) => name));
  for (const name of inheritedNames) {
    const inherited = wbValues.get(name);
    if (inherited && !portalOverrides.has(name))
      portalTokens.push(foundationToken(name, inherited.domain, [inherited.variable], inherited.source));
  }
  const portalEntry = portal.readPackagedFile(releaseFile(portal, '.')).toString('utf8');
  const portalIconNames = new Set([...portalEntry.matchAll(/\bname:\s*("(?:[^"\\]|\\.)*")/g)]
    .map(([, name]) => JSON.parse(name)));
  // The Portal library ships its icon usage through WorkbenchIcon in its public entry.
  const portalIcons = wbIcons.filter((icon) =>
    icon.component === 'WorkbenchIcon' && [icon.name, icon.alias].some((name) => portalIconNames.has(name)),
  ).map((icon) => ({ ...icon, group: '官网复用的工作台图标' }));

  return {
    [workbench.name]: { tokens: wbTokens, icons: wbIcons },
    [ai.name]: { tokens: aiTokens, icons: aiIcons },
    [portal.name]: { tokens: portalTokens, icons: portalIcons },
  };
}

const pagesFontDir = 'skills/partner-ui-pages/assets/fonts';

// The SFC shell is a local port of Workbench Studio. Compile it with the same Vue
// compiler already used for the release's portable examples.
function studioSources(root, fontLoader, samples) {
  return {
    name: 'studio-sources',
    setup(builder) {
      builder.onLoad({ filter: /\.(?:ttf|webp)$/ }, ({ path }) => {
        const local = relative(root, realpathSync(path)).replaceAll('\\', '/');
        const font =
          local === pagesFontDir + '/HarmonyOS_Sans.ttf' ||
          local === pagesFontDir + '/HarmonyOS_Sans_SC.ttf';
        if (!font && !(local.startsWith('gallery/media/') && local.endsWith('.webp'))) return;
        return { contents: readFileSync(path), loader: font ? fontLoader : 'dataurl' };
      });
      builder.onResolve({ filter: /^studio-sfc-css:/ }, ({ path }) => ({
        path: path.slice('studio-sfc-css:'.length),
        namespace: 'studio-sfc-css',
      }));
      // Only the renderer imports artwork. Both delivery formats compile the packaged SFC.
      builder.onResolve({ filter: /^gallery:samples$/ }, () => ({ path: 'samples', namespace: 'portal' }));
      builder.onLoad({ filter: /^samples$/, namespace: 'portal' }, () => ({
        contents: samples.map(({ sample }) => `import ${sample} from "sample:${sample}.vue";`).join('\n') +
          'export default {' + samples.map(({ id, sample, props }) =>
            `"${id}":{component:${sample},props:${JSON.stringify(props)}}`).join(',') + '}',
        resolveDir: root,
      }));
      const sources = new Map(samples.map(({ sample, source }) => [sample + '.vue', source]));
      builder.onResolve({ filter: /^sample:/ }, ({ path }) => ({ path: path.slice(7), namespace: 'portal' }));
      const styles = new Map();
      builder.onLoad({ filter: /.*/, namespace: 'studio-sfc-css' }, ({ path }) => ({
        contents: styles.get(path),
        loader: 'css',
      }));
      builder.onLoad({ filter: /\.vue$/ }, ({ path, namespace }) => {
        const sample = namespace === 'portal';
        const filename = sample ? 'samples/' + path : relative(root, path).replaceAll('\\', '/');
        const id = 'data-v-' + hash(filename).slice(0, 8);
        const { descriptor, errors } = parse(sample ? sources.get(path) : readFileSync(path, 'utf8'), { filename });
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
          loader: sample ? 'ts' : 'js',
          resolveDir: sample ? root : dirname(path),
          watchFiles: sample ? [] : [path],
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
  const foundation = buildFoundation(actual.packages);
  const samples = portalSamples(actual.packages.find((pkg) => pkg.name === 'huawei-partner-portal-ui'));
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
      for (const { id, sample, title, group, kind, imports, description, preview, guide, check, source } of samples) {
        catalog.push({
          id, source: pkg.name, version: pkg.version, commit: pkg.sourceCommit, buildDate: lock.buildDate,
          label: title, kind: 'recipe', sample, group, sampleKind: kind, imports, summary: description,
          props: {}, cases: [], preview: true, exampleCode: source,
          useWhen: [guide], rules: [preview, check, '宿主先加载 @workbench/ui-vue3/styles.css。示例图片可由宿主提供。'],
          avoidWhen: [],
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
  const entryPoints = {
    host: resolve(root, 'gallery/app.js'),
    renderer: resolve(root, 'gallery/renderer.js'),
    fonts: resolve(root, 'gallery/styles/fonts.css'),
  };

  const createVirtualPlugin = (eager) => ({
    name: 'gallery-data',
    setup(b) {
      b.onResolve({ filter: /^gallery:(?:catalog|foundation)$/ }, ({ path }) => ({
        path: path.slice('gallery:'.length),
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
        if (args.path === 'catalog' || args.path === 'foundation') {
          const data = args.path === 'catalog' ? catalog : foundation;
          return { contents: `export default ${JSON.stringify(data)}`, loader: 'js', resolveDir: root };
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

  const studioOptions = (fontLoader, eager) => ({
    absWorkingDir: root,
    entryPoints,
    bundle: true,
    platform: 'browser',
    charset: 'utf8',
    minify: true,
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
    plugins: [studioSources(root, fontLoader, samples), createVirtualPlugin(eager), singleTinyRobot(robot), installedAssets(root, aiRoot)],
    loader: {
      '.png': 'dataurl',
      '.ttf': fontLoader,
      '.webp': 'dataurl',
      '.woff2': fontLoader,
      '.woff': fontLoader,
      '.svg': 'dataurl',
    },
  });

  // The HTTP documents share fonts and runtime chunks but have separate CSS entries.
  const result = await build({
    ...studioOptions('file', false),
    outdir: resolve(outDir, 'assets'),
    splitting: true,
    format: 'esm',
    metafile: true,
    assetNames: '[name]-[hash]',
    entryNames: '[name]-[hash]',
    chunkNames: 'chunk-[hash]',
  });

  const outputs = Object.entries(result.metafile.outputs);
  const entryOutput = (name) => {
    const result = outputs.find(([, value]) => resolve(root, value.entryPoint ?? '') === entryPoints[name]);
    if (!result) throw Error('GALLERY_ENTRY_MISSING: ' + name);
    return result;
  };
  const fonts = entryOutput('fonts')[0];
  const assetPath = (file) => 'assets/' + basename(file);
  const hostAttributes = 'class="consumer-host" data-wb-profile="workbench"';
  const rendererAttributes = 'class="consumer-renderer"';
  for (const [file, mode, title] of [
    ['index.html', 'host', 'Partner UI Consumer Studio'],
    ['renderer.html', 'renderer', 'Partner UI · 整页预览'],
  ]) {
    const [js, { cssBundle }] = entryOutput(mode);
    if (!cssBundle) throw Error('GALLERY_CSS_MISSING: ' + mode);
    const styles = [cssBundle, fonts].map((css) => `<link rel="stylesheet" href="./${assetPath(css)}">`).join('');
    const attributes = mode === 'host' ? hostAttributes : rendererAttributes;
    writeFileSync(
      resolve(outDir, file),
      `<!doctype html><html lang="zh-CN" ${attributes}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>${title}</title>${styles}</head><body><div id="app"></div><script type="module" src="./${assetPath(js)}"></script></body></html>\n`,
    );
  }

  // The offline host and its sandboxed frame also use independent bundles. Store fonts once.
  const singleResult = await build({
    ...studioOptions('dataurl', true),
    format: 'iife',
    write: false,
    outdir: resolve(outDir, 'offline'),
  });

  const encodedPayloads = JSON.stringify(
    ['host.css', 'host.js', 'renderer.css', 'renderer.js', 'fonts.css'].map((name) => {
      const file = singleResult.outputFiles.find((file) => basename(file.path) === name);
      if (!file?.contents.length) throw Error('GALLERY_STANDALONE_PAYLOAD_MISSING: ' + name);
      return Buffer.from(gzipSync(file.contents, { level: 9, mtime: 0 })).toString('base64');
    }),
  );
  const fontLicense = readFileSync(resolve(root, pagesFontDir, 'LICENSE.txt'));
  writeFileSync(resolve(outDir, 'FONT-LICENSE.txt'), fontLicense);
  const fontNotice = fontLicense.toString('utf8')
    .replaceAll('\0', '')
    .replaceAll('-->', '—>')
    .split(/\r?\n/).map((line) => line.trimEnd()).join('\n').trim();
  writeFileSync(
    resolve(outDir, 'studio-standalone.html'),
    `<!doctype html><html lang="zh-CN" ${hostAttributes}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Partner UI Consumer Studio（离线单文件版）</title><!-- ${fontNotice} --></head><body><div id="app"></div><script>
(async () => {
  const [hostCss, hostJs, rendererCss, rendererJs, fonts] = await Promise.all(${encodedPayloads}.map(async value => {
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(value) : Uint8Array.from(atob(value), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).text();
  }));
  const styleEnd = '<' + '/style>';
  const scriptEnd = '<' + '/script>';
  let frameDocument;
  window.__PUI_STUDIO_FRAME__ = () => frameDocument ??= '<!doctype html><html lang="zh-CN" ${rendererAttributes}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
    (rendererCss + '\\n' + fonts).replaceAll(/<[/]style/gi, '<\\\\/style') + styleEnd +
    '</head><body><div id="app"></div><script>' +
    rendererJs.replaceAll(/<[/]script/gi, '<\\\\/script') + scriptEnd + '</body></html>';
  const style = document.createElement('style');
  style.textContent = hostCss + '\\n' + fonts;
  document.head.append(style);
  const script = document.createElement('script');
  script.textContent = hostJs;
  document.body.append(script);
})();
</script></body></html>\n`,
  );

  const files = filesIn(outDir).sort();
  const totalBytes = files.reduce((n, f) => n + statSync(f).size, 0);
  const initialSet = new Set();
  const visit = (key) => {
    const path = resolve(root, key);
    if (initialSet.has(path)) return;
    initialSet.add(path);
    const meta = result.metafile.outputs[key];
    if (!meta) return;
    if (meta.cssBundle) visit(meta.cssBundle);
    for (const imp of meta.imports ?? [])
      if (imp.kind !== 'dynamic-import' && !imp.external) visit(imp.path);
  };
  [resolve(outDir, 'index.html'), resolve(outDir, 'renderer.html'),
    entryOutput('host')[0], entryOutput('renderer')[0], fonts].forEach(visit);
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
      foundation: Object.fromEntries(Object.entries(foundation).map(([name, { tokens, icons }]) =>
        [name, { tokens: tokens.length, icons: icons.length }])),
      standaloneBytes: statSync(resolve(outDir, 'studio-standalone.html')).size,
      initialBytes,
      dynamicBytes: totalBytes - initialBytes,
      totalBytes,
      runtime,
    },
  };
}
