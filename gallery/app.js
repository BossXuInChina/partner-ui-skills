import '@workbench/ui-vue3/styles.css';
import '@opentiny/tiny-robot/dist/style.css';
import 'huawei-partner-ai-ui/styles.css';
import 'huawei-partner-portal-ui/styles.css';
import './style.css';

import {
  computed,
  createApp,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch,
} from 'vue';
import * as Workbench from '@workbench/ui-vue3';
import * as AiUi from 'huawei-partner-ai-ui';
import * as PortalUi from 'huawei-partner-portal-ui';
import catalog from 'gallery:catalog';
import examples from 'gallery:examples';

const PACKAGE_META = {
  '@workbench/ui-vue3': { short: 'Workbench', registry: Workbench },
  'huawei-partner-ai-ui': { short: 'AI UI', registry: AiUi },
  'huawei-partner-portal-ui': { short: 'Portal', registry: PortalUi },
};

const OVERLAY_IDS = new Set(['wb-drawer', 'wb-modal', 'wb-feedback-dialog', 'ui-dialog']);
const VIEWPORTS = [
  { id: 'auto', label: '自适应', width: null },
  { id: '1280', label: '1280', width: 1280 },
  { id: '1024', label: '1024', width: 1024 },
  { id: '390', label: '390', width: 390 },
  { id: '320', label: '320', width: 320 },
];

const KIND_LABELS = {
  component: '组件',
  block: '区块',
  pattern: '模式',
  floor: '楼层',
};

function defaultPropValue(name, spec) {
  if (spec?.default !== undefined && spec.default !== null && typeof spec.default !== 'object') {
    return spec.default;
  }
  if (Array.isArray(spec?.enum) && spec.enum.length) return spec.enum[0];
  const typeText = Array.isArray(spec?.type) ? spec.type.join('|') : String(spec?.type ?? '');
  if (/boolean/i.test(typeText)) {
    if (name === 'modelValue' || name === 'open' || name === 'visible') return false;
    return false;
  }
  if (/number/i.test(typeText)) return 1;
  if (/string/i.test(typeText)) {
    if (/title|label|heading/i.test(name)) return '伙伴工作台示例标题';
    if (/text|message|description|subtitle|content/i.test(name))
      return '消费级组件实时预览示例文案，可在右侧面板直接调整参数。';
    if (/placeholder/i.test(name)) return '请输入内容';
    return '';
  }
  return undefined;
}

function editablePropEntries(asset) {
  const result = [];
  for (const [name, spec] of Object.entries(asset?.props ?? {})) {
    if (name === 'api' || name === 'items' || name === 'rows' || name === 'columns' || name === 'messages')
      continue;
    const typeText = Array.isArray(spec?.type) ? spec.type.join(' | ') : String(spec?.type ?? '');
    if (Array.isArray(spec?.enum) && spec.enum.length > 0 && spec.enum.length <= 12) {
      result.push({ name, kind: 'enum', options: spec.enum, spec });
    } else if (/^boolean$/i.test(typeText.trim())) {
      result.push({ name, kind: 'boolean', spec });
    } else if (/^string$/i.test(typeText.trim())) {
      result.push({ name, kind: 'string', spec });
    } else if (/^number$/i.test(typeText.trim())) {
      result.push({ name, kind: 'number', spec });
    }
  }
  return result.slice(0, 12);
}

function createCuratedPreview(asset, liveProps) {
  const pkg = PACKAGE_META[asset.source];
  const exportName = asset.publicImport?.exportName;
  const Comp = exportName ? pkg?.registry?.[exportName] : null;
  if (!Comp) return null;

  return defineComponent({
    name: `StudioLive_${exportName}`,
    setup() {
      const overlayOpen = ref(false);
      const localVal = ref(liveProps.modelValue ?? '');
      return () => {
        const bound = { ...liveProps };
        if (asset.id === 'wb-button' || exportName === 'WorkbenchButton') {
          return h(Comp, bound, { default: () => bound.label || '主要操作按钮' });
        }
        if (asset.id === 'wb-tag' || exportName === 'WorkbenchTag') {
          return h(Comp, bound, { default: () => bound.label || '稳定交付' });
        }
        if (asset.id === 'wb-alert' || exportName === 'WorkbenchAlert') {
          return h(Comp, {
            title: bound.title || '消费级正式包提示',
            message: bound.message || '当前预览运行在 @workbench/ui-vue3@0.6.0 稳定消费包。',
            ...bound,
          });
        }
        if (exportName === 'AiSummaryCard') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                text: bound.text || '已结合伙伴经营数据生成二期 GenUI 摘要，支持独立卡片容器渲染。',
                ...bound,
              }),
            ],
          );
        }
        if (exportName === 'BusinessNavigationCard') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                title: bound.title || '前往续签协议工作台',
                description: bound.description || '查看未来 90 天内待续签的核心伙伴协议并批量发起复核。',
                target: { target: 'agreement-renewals' },
                ...bound,
              }),
            ],
          );
        }
        if (exportName === 'IntentClarification') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                title: bound.title || '请选择您要进一步处理的业务方向',
                items: [
                  { id: '1', label: '查看 Q4 待续签伙伴协议清单' },
                  { id: '2', label: '核对华东区渠道激励申报进度' },
                ],
                ...bound,
              }),
            ],
          );
        }
        if (exportName === 'InformationSources') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                sources: [
                  { id: 's1', title: '2026 伙伴激励政策手册 · 第 4 章', url: '#policy' },
                  { id: 's2', title: '华东区年度签约与返点核算记录', url: '#audit' },
                ],
                ...bound,
              }),
            ],
          );
        }
        if (exportName === 'AiNotice' || exportName === 'AiAlert') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                type: bound.type || 'info',
                title: bound.title || 'AI 助手提示',
                message: bound.message || '当前展示为 huawei-partner-ai-ui@0.4.0 二期正式视觉。',
                ...bound,
              }),
            ],
          );
        }
        if (exportName === 'WorkspaceSmartCard') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                title: bound.title || '工作区智慧提醒',
                items: [
                  {
                    id: 'due',
                    fragments: [
                      { text: '3 份核心协议', emphasis: 'data' },
                      { text: '将在 30 天内到期，建议提前核对材料。' },
                    ],
                    action: { label: '立即查看', navigation: { target: 'agreements' } },
                  },
                ],
                ...bound,
              }),
            ],
          );
        }
        if (exportName === 'WorkspaceSmartTag') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [h(Comp, { text: bound.text || 'AI 洞察 · 2 项待处理', ...bound })],
          );
        }
        if (exportName === 'WorkspaceSmartTabs') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                modelValue: localVal.value || 'overview',
                'onUpdate:modelValue': (v) => (localVal.value = v),
                items: [
                  { value: 'overview', label: '智慧概览', smart: true },
                  { value: 'agreements', label: '协议清单' },
                ],
              }),
            ],
          );
        }
        if (exportName === 'BusinessTable') {
          return h(
            'div',
            { class: 'partner-ai partner-ai-card-theme', style: { height: 'auto' } },
            [
              h(Comp, {
                columns: [
                  { key: 'partner', label: '伙伴名称' },
                  { key: 'region', label: '区域' },
                  { key: 'amount', label: '核销金额' },
                ],
                rows: [
                  { partner: '华东智联科技', region: '华东区', amount: '¥ 1,280,000' },
                  { partner: '南华云网集成', region: '华南区', amount: '¥ 860,000' },
                ],
                ...bound,
              }),
            ],
          );
        }
        if (exportName === 'PortalHero' || exportName === 'PortalPageBanner' || exportName === 'PortalSubBanner') {
          return h(Comp, {
            title: bound.title || '华为伙伴官网 · 能力发展与赋能中心',
            subtitle: bound.subtitle || '提供角色化学习路径、认证课程与联合方案支持。',
            description: bound.description || '基于 huawei-partner-portal-ui@0.3.0 正式消费包实时渲染。',
            ...bound,
          });
        }
        if (exportName === 'PortalQuickLinks') {
          return h(Comp, {
            items: [
              { title: '岗位学习', description: '按角色定制成长路径', href: '#role' },
              { title: '认证体系', description: '查询考试与续证要求', href: '#cert' },
              { title: '方案工具', description: '配置报价与售前支持', href: '#tools' },
            ],
            ...bound,
          });
        }
        if (exportName === 'PortalSiteFooter') {
          return h(Comp, bound);
        }
        if (OVERLAY_IDS.has(asset.id)) {
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            h('p', { style: { margin: 0, color: '#595959', fontSize: '13px' } }, '浮层在当前标本框内定位演示，打开后右侧参数面板仍可实时操作；点击右上角「整页预览」可体验窗口级覆盖。'),
            h('div', [
              h(
                Workbench.WorkbenchButton,
                { type: 'primary', onClick: () => (overlayOpen.value = true) },
                { default: () => `打开 ${asset.label}` },
              ),
            ]),
            h(
              Comp,
              {
                ...bound,
                modelValue: overlayOpen.value,
                'onUpdate:modelValue': (v) => (overlayOpen.value = v),
                title: bound.title || `${asset.label} · 示例标题`,
              },
              { default: () => h('div', { style: { padding: '8px 0' } }, '这里是浮层正文内容区域，可在右侧面板实时调整属性。') },
            ),
          ]);
        }
        return h(
          Comp,
          {
            ...bound,
            modelValue: localVal.value,
            'onUpdate:modelValue': (v) => (localVal.value = v),
          },
          { default: () => bound.label || asset.label },
        );
      };
    },
  });
}

function buildImportSnippet(asset) {
  const exp = asset.publicImport?.exportName ?? asset.id;
  const css =
    asset.source === '@workbench/ui-vue3'
      ? `import '@workbench/ui-vue3/styles.css';`
      : asset.source === 'huawei-partner-ai-ui'
        ? `import 'huawei-partner-ai-ui/styles.css';`
        : `import '@workbench/ui-vue3/styles.css';\nimport 'huawei-partner-portal-ui/styles.css';`;
  return `import { ${exp} } from '${asset.source}';\n${css}`;
}

const StudioApp = defineComponent({
  name: 'PartnerUiConsumerStudio',
  setup() {
    const params = new URLSearchParams(window.location.search);
    const isStandaloneRoute = params.get('standalone') === '1';
    const isFileProtocol = window.location.protocol === 'file:';

    const query = ref('');
    const pkgFilter = ref('all');
    const kindFilter = ref('all');
    const activeTab = ref('preview');
    const viewportId = ref('auto');
    const fullscreenStage = ref(isStandaloneRoute);
    const copied = ref(false);

    const initialId = params.get('id') || (window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : '');
    const selectedId = ref(
      catalog.some((a) => a.id === initialId) ? initialId : (catalog[0]?.id ?? ''),
    );

    const filtered = computed(() => {
      const q = query.value.trim().toLowerCase();
      return catalog.filter((item) => {
        if (pkgFilter.value !== 'all' && item.source !== pkgFilter.value) return false;
        if (kindFilter.value !== 'all' && item.kind !== kindFilter.value) return false;
        if (!q) return true;
        return [item.id, item.label, item.publicImport?.exportName, item.summary, item.source]
          .filter(Boolean)
          .some((text) => String(text).toLowerCase().includes(q));
      });
    });

    const current = computed(
      () => catalog.find((item) => item.id === selectedId.value) ?? filtered.value[0] ?? catalog[0],
    );

    const packageVersions = computed(() => {
      const seen = new Map();
      for (const item of catalog) {
        if (!seen.has(item.source)) seen.set(item.source, item.version);
      }
      return [...seen.entries()];
    });

    const propSpecs = computed(() => editablePropEntries(current.value));
    const liveProps = reactive({});
    const hasPropOverrides = ref(false);
    const loadedExample = shallowRef(null);
    const exampleError = ref('');

    function resetProps() {
      for (const key of Object.keys(liveProps)) delete liveProps[key];
      for (const entry of propSpecs.value) {
        const val = defaultPropValue(entry.name, entry.spec);
        if (val !== undefined) liveProps[entry.name] = val;
      }
      hasPropOverrides.value = false;
    }

    async function loadPreviewFor(asset) {
      loadedExample.value = null;
      exampleError.value = '';
      if (!asset) return;
      resetProps();
      const loader = examples[asset.id];
      if (loader) {
        try {
          const mod = await loader();
          loadedExample.value = mod.default ?? mod;
          return;
        } catch (err) {
          exampleError.value = err instanceof Error ? err.message : String(err);
        }
      }
    }

    watch(
      current,
      (asset) => {
        if (asset && !isStandaloneRoute) {
          window.history.replaceState(null, '', '#' + encodeURIComponent(asset.id));
        }
        void loadPreviewFor(asset);
      },
      { immediate: true },
    );

    const activeComponent = computed(() => {
      if (!current.value) return null;
      if (loadedExample.value && !hasPropOverrides.value) return loadedExample.value;
      return createCuratedPreview(current.value, liveProps) ?? loadedExample.value;
    });

    const currentViewport = computed(
      () => VIEWPORTS.find((v) => v.id === viewportId.value) ?? VIEWPORTS[0],
    );

    function openFullPagePreview() {
      if (!current.value) return;
      if (!isFileProtocol && !isStandaloneRoute) {
        const url = new URL(window.location.href);
        url.searchParams.set('standalone', '1');
        url.searchParams.set('id', current.value.id);
        url.hash = '';
        const win = window.open(url.href, '_blank', 'noopener');
        if (!win) fullscreenStage.value = true;
      } else {
        fullscreenStage.value = true;
      }
    }

    function onKeyDown(event) {
      if (event.key === 'Escape' && fullscreenStage.value && !isStandaloneRoute) {
        fullscreenStage.value = false;
      }
    }
    onMounted(() => window.addEventListener('keydown', onKeyDown));
    onBeforeUnmount(() => window.removeEventListener('keydown', onKeyDown));

    async function copyImport() {
      if (!current.value) return;
      try {
        await navigator.clipboard.writeText(buildImportSnippet(current.value));
        copied.value = true;
        setTimeout(() => (copied.value = false), 1500);
      } catch {
        /* Clipboard unavailable under restricted contexts. */
      }
    }

    function renderSpecimenBody() {
      if (!current.value) return h('div', { class: 'studio-empty' }, '未选中任何资产');
      if (exampleError.value && !activeComponent.value) {
        return h('div', { class: 'studio-empty' }, '预览加载失败：' + exampleError.value);
      }
      if (!activeComponent.value) {
        return h(
          'div',
          { class: 'studio-empty' },
          '该资产为组合规则/无独立挂载组件，请切换到「使用规范与 API」查阅契约。',
        );
      }
      return h(activeComponent.value, { key: current.value.id + (hasPropOverrides.value ? ':live' : ':ex') });
    }

    return () => {
      const asset = current.value;
      if (fullscreenStage.value && asset) {
        return h('div', { class: 'studio-fullscreen-stage', role: 'dialog', 'aria-label': '整页预览舞台' }, [
          h('div', { class: 'studio-fullscreen-bar' }, [
            h('div', { class: 'studio-asset-title-row' }, [
              h('strong', null, `${asset.label} · 整页预览`),
              h('span', { class: 'studio-asset-export' }, asset.publicImport?.exportName ?? asset.id),
              h('span', { class: 'studio-pill studio-pill--stable' }, `${asset.source}@${asset.version}`),
            ]),
            h(
              'button',
              {
                class: 'studio-btn',
                onClick: () => {
                  if (isStandaloneRoute) window.close();
                  else fullscreenStage.value = false;
                },
              },
              isStandaloneRoute ? '关闭窗口' : '返回工作台 (Esc)',
            ),
          ]),
          h('div', { class: 'studio-fullscreen-content' }, [renderSpecimenBody()]),
        ]);
      }

      const isOverlay = asset && OVERLAY_IDS.has(asset.id);
      const fixedWidth = currentViewport.value.width;
      const frameStyle = fixedWidth ? { width: fixedWidth + 'px', maxWidth: '100%' } : {};

      return h('div', { class: 'studio-shell' }, [
        // Top bar
        h('header', { class: 'studio-topbar' }, [
          h('div', { class: 'studio-brand' }, [
            h('span', { class: 'studio-brand-mark' }, 'P'),
            h('span', { class: 'studio-brand-title' }, 'Partner UI Consumer Studio'),
            h(
              'div',
              { class: 'studio-version-pills' },
              [
                ...packageVersions.value.map(([name, ver]) =>
                  h('span', { key: name, class: 'studio-pill' }, `${PACKAGE_META[name]?.short ?? name} ${ver}`),
                ),
                h('span', { class: 'studio-pill studio-pill--stable' }, '稳定消费版'),
              ],
            ),
          ]),
          h('div', { class: 'studio-topbar-controls' }, [
            h(
              'div',
              { class: 'studio-segmented', role: 'group', 'aria-label': '视口宽度切换' },
              VIEWPORTS.map((vp) =>
                h(
                  'button',
                  {
                    key: vp.id,
                    type: 'button',
                    'aria-pressed': String(viewportId.value === vp.id),
                    onClick: () => (viewportId.value = vp.id),
                  },
                  vp.label,
                ),
              ),
            ),
          ]),
        ]),

        // 3-column body
        h('div', { class: 'studio-body' }, [
          // Left Rail
          h('aside', { class: 'studio-rail', 'aria-label': '三库组件目录' }, [
            h('div', { class: 'studio-rail-head' }, [
              h('input', {
                class: 'studio-search',
                type: 'search',
                value: query.value,
                placeholder: '搜索组件、区块、楼层或导出名...',
                onInput: (e) => (query.value = e.target.value),
              }),
              h('div', { class: 'studio-filter-row' }, [
                ...[
                  ['all', '全部'],
                  ['@workbench/ui-vue3', 'Workbench'],
                  ['huawei-partner-ai-ui', 'AI UI'],
                  ['huawei-partner-portal-ui', 'Portal'],
                ].map(([val, label]) =>
                  h(
                    'button',
                    {
                      key: val,
                      type: 'button',
                      class: 'studio-chip',
                      'aria-pressed': String(pkgFilter.value === val),
                      onClick: () => (pkgFilter.value = val),
                    },
                    label,
                  ),
                ),
              ]),
              h('div', { class: 'studio-filter-row' }, [
                ...[
                  ['all', '全部类型'],
                  ['component', '组件'],
                  ['block', '区块'],
                  ['floor', '楼层'],
                  ['pattern', '模式'],
                ].map(([val, label]) =>
                  h(
                    'button',
                    {
                      key: val,
                      type: 'button',
                      class: 'studio-chip',
                      'aria-pressed': String(kindFilter.value === val),
                      onClick: () => (kindFilter.value = val),
                    },
                    label,
                  ),
                ),
              ]),
              h('div', { class: 'studio-count' }, `共 ${filtered.value.length} / ${catalog.length} 项公开资产`),
            ]),
            h(
              'nav',
              { class: 'studio-list' },
              filtered.value.map((item) =>
                h(
                  'button',
                  {
                    key: item.id,
                    type: 'button',
                    class: 'studio-nav-item',
                    'aria-current': item.id === asset?.id ? 'true' : undefined,
                    onClick: () => {
                      selectedId.value = item.id;
                      activeTab.value = 'preview';
                    },
                  },
                  [
                    h('div', { class: 'studio-nav-top' }, [
                      h('span', { class: 'studio-nav-label' }, item.label),
                      h('span', { class: 'studio-nav-badge' }, '稳定'),
                    ]),
                    h(
                      'span',
                      { class: 'studio-nav-sub' },
                      `${item.publicImport?.exportName ?? item.id} · ${PACKAGE_META[item.source]?.short ?? item.source}`,
                    ),
                  ],
                ),
              ),
            ),
          ]),

          // Center Stage
          h('main', { class: 'studio-stage' }, [
            asset &&
              h('div', { class: 'studio-asset-header' }, [
                h('div', { class: 'studio-asset-heading' }, [
                  h('div', { class: 'studio-asset-title-row' }, [
                    h('h1', { class: 'studio-asset-title' }, asset.label),
                    h('span', { class: 'studio-asset-export' }, asset.publicImport?.exportName ?? asset.id),
                    h('span', { class: 'studio-pill studio-pill--pkg' }, `${asset.source}@${asset.version}`),
                    h('span', { class: 'studio-pill studio-pill--stable' }, KIND_LABELS[asset.kind] ?? asset.kind),
                  ]),
                  asset.summary && h('p', { class: 'studio-asset-summary' }, asset.summary),
                ]),
              ]),

            asset &&
              h('div', { class: 'studio-stage-toolbar' }, [
                h('div', { class: 'studio-segmented', role: 'tablist' }, [
                  ...[
                    ['preview', '实时预览'],
                    ['api', '使用规范与 API'],
                    ['code', '可移植代码'],
                  ].map(([id, label]) =>
                    h(
                      'button',
                      {
                        key: id,
                        type: 'button',
                        role: 'tab',
                        'aria-pressed': String(activeTab.value === id),
                        onClick: () => (activeTab.value = id),
                      },
                      label,
                    ),
                  ),
                ]),
                h('div', { style: { display: 'flex', gap: '8px' } }, [
                  h(
                    'button',
                    { type: 'button', class: 'studio-btn', onClick: openFullPagePreview },
                    isFileProtocol ? '⛶ 整页舞台展开' : '↗ 整页预览',
                  ),
                ]),
              ]),

            // Tab 1: Live Specimen Frame
            asset &&
              activeTab.value === 'preview' &&
              h(
                'div',
                {
                  class: ['studio-canvas-outer', fixedWidth ? 'studio-canvas-outer--fixed' : ''],
                },
                [
                  fixedWidth &&
                    h('div', { class: 'studio-canvas-meta' }, `画布边界：${fixedWidth}px（可切回「自适应」铺满中栏）`),
                  h(
                    'div',
                    {
                      class: ['studio-specimen-frame', isOverlay ? 'studio-specimen-frame--overlay' : ''],
                      style: frameStyle,
                    },
                    [h('div', { class: 'studio-specimen-mount' }, [renderSpecimenBody()])],
                  ),
                ],
              ),

            // Tab 2: API & Guidelines
            asset &&
              activeTab.value === 'api' &&
              h('div', { class: 'studio-card' }, [
                h('h3', null, '公开 Props 契约'),
                Object.keys(asset.props ?? {}).length
                  ? h('div', { class: 'studio-table-wrap' }, [
                      h('table', { class: 'studio-table' }, [
                        h('thead', null, [
                          h('tr', null, [
                            h('th', null, '属性'),
                            h('th', null, '类型'),
                            h('th', null, '默认值'),
                            h('th', null, '可选值'),
                          ]),
                        ]),
                        h(
                          'tbody',
                          null,
                          Object.entries(asset.props).map(([name, spec]) =>
                            h('tr', { key: name }, [
                              h('td', null, h('code', null, name + (spec.required ? ' *' : ''))),
                              h('td', null, Array.isArray(spec.type) ? spec.type.join(' | ') : String(spec.type ?? '—')),
                              h('td', null, spec.default === undefined ? '—' : JSON.stringify(spec.default)),
                              h('td', null, (spec.enum ?? []).join(' / ') || '—'),
                            ]),
                          ),
                        ),
                      ]),
                    ])
                  : h('p', { class: 'studio-asset-summary' }, '该资产未声明独立 Props。'),
                asset.events?.length
                  ? h('div', null, [
                      h('h3', { style: { marginBottom: '6px' } }, 'Events'),
                      h(
                        'ul',
                        { class: 'studio-list-bullets' },
                        asset.events.map((ev) => h('li', { key: ev }, h('code', null, ev))),
                      ),
                    ])
                  : null,
                asset.slots?.length
                  ? h('div', null, [
                      h('h3', { style: { marginBottom: '6px' } }, 'Slots'),
                      h(
                        'ul',
                        { class: 'studio-list-bullets' },
                        asset.slots.map((sl) => h('li', { key: sl }, h('code', null, sl))),
                      ),
                    ])
                  : null,
                asset.useWhen?.length
                  ? h('div', null, [
                      h('h3', { style: { marginBottom: '6px' } }, '适用场景'),
                      h(
                        'ul',
                        { class: 'studio-list-bullets' },
                        asset.useWhen.map((text, idx) => h('li', { key: idx }, text)),
                      ),
                    ])
                  : null,
              ]),

            // Tab 3: Portable Code
            asset &&
              activeTab.value === 'code' &&
              h('div', { class: 'studio-card' }, [
                h('h3', null, '公开导入与示例代码'),
                h(
                  'pre',
                  { class: 'studio-code' },
                  asset.exampleCode || `${buildImportSnippet(asset)}\n\n<!-- 使用 <${asset.publicImport?.exportName ?? asset.id} /> -->`,
                ),
              ]),
          ]),

          // Right Inspector
          h('aside', { class: 'studio-inspector', 'aria-label': '属性调参面板' }, [
            asset &&
              h('div', { class: 'studio-inspector-section' }, [
                h('div', { class: 'studio-inspector-head' }, [
                  h('h2', { class: 'studio-inspector-title' }, '公开导入'),
                  h('button', { type: 'button', class: 'studio-btn', onClick: copyImport }, copied.value ? '已复制' : '复制'),
                ]),
                h('div', { class: 'studio-import-box' }, buildImportSnippet(asset)),
              ]),

            asset &&
              h('div', { class: 'studio-inspector-section' }, [
                h('div', { class: 'studio-inspector-head' }, [
                  h('h2', { class: 'studio-inspector-title' }, '属性调参'),
                  h('button', { type: 'button', class: 'studio-btn', onClick: resetProps }, '恢复默认'),
                ]),
                propSpecs.value.length
                  ? propSpecs.value.map((entry) => {
                      if (entry.kind === 'boolean') {
                        return h('div', { key: entry.name, class: 'studio-control-row' }, [
                          h('label', { for: 'prop-' + entry.name }, entry.name),
                          h('input', {
                            id: 'prop-' + entry.name,
                            type: 'checkbox',
                            checked: Boolean(liveProps[entry.name]),
                            onChange: (e) => {
                              liveProps[entry.name] = e.target.checked;
                              hasPropOverrides.value = true;
                            },
                          }),
                        ]);
                      }
                      if (entry.kind === 'enum') {
                        return h('div', { key: entry.name, class: 'studio-control' }, [
                          h('label', { for: 'prop-' + entry.name }, entry.name),
                          h(
                            'select',
                            {
                              id: 'prop-' + entry.name,
                              value: liveProps[entry.name] ?? '',
                              onChange: (e) => {
                                liveProps[entry.name] = e.target.value;
                                hasPropOverrides.value = true;
                              },
                            },
                            entry.options.map((opt) =>
                              h('option', { key: String(opt), value: String(opt) }, String(opt)),
                            ),
                          ),
                        ]);
                      }
                      return h('div', { key: entry.name, class: 'studio-control' }, [
                        h('label', { for: 'prop-' + entry.name }, entry.name),
                        h('input', {
                          id: 'prop-' + entry.name,
                          type: entry.kind === 'number' ? 'number' : 'text',
                          value: liveProps[entry.name] ?? '',
                          onInput: (e) => {
                            liveProps[entry.name] =
                              entry.kind === 'number' ? Number(e.target.value) : e.target.value;
                            hasPropOverrides.value = true;
                          },
                        }),
                      ]);
                    })
                  : h('div', { class: 'studio-count' }, '该资产通过数据对象或插槽配置，可切换「使用规范与 API」查看完整结构。'),
              ]),

            asset &&
              h('div', { class: 'studio-inspector-section' }, [
                h('h2', { class: 'studio-inspector-title' }, '包与版本信息'),
                h('div', { class: 'studio-count' }, `包名：${asset.source}`),
                h('div', { class: 'studio-count' }, `版本：${asset.version}（稳定消费版）`),
                h('div', { class: 'studio-count' }, `Commit：${String(asset.commit ?? '').slice(0, 10)}`),
                h('div', { class: 'studio-count' }, `构建日期：${asset.buildDate}`),
              ]),
          ]),
        ]),
      ]);
    };
  },
});

createApp(StudioApp).mount('#app');
