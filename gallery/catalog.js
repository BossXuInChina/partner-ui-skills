import catalog from 'gallery:catalog';
import { workbenchGroups } from './workbench-groups.js';

const all = { id: 'all', label: '全部', icon: '布局视图/视图=宫格,尺寸=16,面性=off' };
const component = { id: 'component', label: '组件', icon: all.icon };
const block = { id: 'block', label: '区块', icon: '图层/尺寸=16' };
const pattern = { id: 'pattern', label: '模式', icon: '默认/尺寸=16,类型=组合图标' };
const floor = { id: 'floor', label: '组件与布局', icon: '布局视图/视图=导航,尺寸=16,面性=off' };

const aiGroups = [
  {
    id: 'conversation', label: '对话与宿主', icon: block.icon,
    assets: {
      'agreement-assistant-panel': '协议助手面板',
      'chat-panel': '对话面板',
      'conversation-history-panel': '历史会话',
      'assistant-host-layout': '助手宿主布局',
      'business-overlay-host': '业务浮层宿主',
      'ui-dialog': '业务对话框',
    },
  },
  {
    id: 'business', label: '业务与智慧卡片', icon: all.icon,
    assets: {
      'workspace-smart-card': '工作区智慧卡片',
      'workspace-smart-tabs': '工作区智慧页签',
      'workspace-smart-tag': '工作区智慧标签',
      'workspace-smart-icon': '工作区智慧图标',
      'business-navigation-card': '业务导航卡片',
      'business-table': '业务表格',
      'agreement-table': '协议表格',
    },
  },
  {
    id: 'genui', label: 'GenUI 与反馈', icon: pattern.icon,
    assets: {
      'ai-summary-card': 'AI 摘要',
      'intent-clarification': '意图澄清',
      'information-sources': '信息来源',
      'message-action-button': '消息行动按钮',
      'ai-notice': 'AI 提示条',
      'ai-alert': 'AI 告警',
      'ai-toast': 'AI 全局提示',
      'ai-icon': 'AI 图标',
      'ai-icon-provider': 'AI 图标供应器',
    },
  },
];

const portalGroups = [
  { id: 'banner', label: '首屏与导航', ids: ['portal-hero', 'portal-page-banner', 'portal-sub-banner', 'portal-quick-links', 'portal-search-banner', 'portal-search-field'] },
  { id: 'content', label: '内容与活动', ids: ['portal-floor-tabs', 'portal-tier-cards', 'portal-text-action', 'portal-floor', 'portal-spotlight', 'portal-media-row', 'portal-meta-list', 'portal-flow-row', 'portal-date-strip', 'portal-filter-panel', 'portal-link-sections'] },
  { id: 'layout', label: '页面框架', ids: ['portal-site-layout', 'portal-site-footer'] },
  ...['完整楼层', '横幅', '业务片段'].map((kind, index) => ({
    id: 'samples-' + index, label: '样板 · ' + kind,
    ids: catalog.filter((asset) => asset.sampleKind === kind).map((asset) => asset.id),
  })),
];

export const packages = [
  { id: 'workbench', name: '@workbench/ui-vue3', short: '工作台', mark: 'W', title: 'Workbench 工作台组件库', library: 'Workbench 资产', first: 'wb-button', unit: '个稳定', categories: [all, component, block, pattern] },
  { id: 'ai-ui', name: 'huawei-partner-ai-ui', short: 'AI', mark: 'A', title: 'AI UI 二期与 GenUI', library: 'AI UI 二期资产', first: 'ai-summary-card', unit: '个稳定', categories: [all, ...aiGroups] },
  { id: 'portal', name: 'huawei-partner-portal-ui', short: '官网', mark: 'P', title: 'Portal 官网楼层', library: 'Portal 官网楼层', first: 'portal-hero', unit: '项资产', categories: [all, floor, { id: 'recipe', label: '楼层样板', icon: block.icon }] },
].map((pkg) => {
  const assets = catalog.filter((asset) => asset.source === pkg.name);
  return { ...pkg, version: assets[0].version, assets };
});

const sourceByName = new Map(packages.map((pkg) => [pkg.name, pkg]));
const assetsById = new Map(catalog.map((asset) => [asset.id, asset]));
const aiTitles = Object.assign({}, ...aiGroups.map((group) => group.assets));
const workbenchTitles = new Map(workbenchGroups.flatMap((group) => group.assets));
export const assetById = (id) => assetsById.get(id);
export const packageOf = (asset) => sourceByName.get(asset.source);

export function assetTitle(asset) {
  const raw = aiTitles[asset.id] ?? workbenchTitles.get(asset.id) ?? asset.label;
  return (raw.match(/^([\u4e00-\u9fff][\s\S]*?)\s+[A-Za-z][A-Za-z0-9\s-]*$/)?.[1] ?? raw)
    .replace(/（Block 候选）$/, '');
}

export function assetCategory(pkg, asset) {
  return pkg.id === 'ai-ui'
    ? aiGroups.find((group) => Object.hasOwn(group.assets, asset.id))?.id
    : asset.kind;
}

export function assetGroups(pkg, assets) {
  const definitions = pkg.id === 'ai-ui'
    ? aiGroups.map(({ id, label, assets: items }) => ({ id, label, ids: Object.keys(items) }))
    : pkg.id === 'portal'
      ? portalGroups
      : [
          ...workbenchGroups.map(({ id, label, assets: items }) => ({ id, label, ids: items.map(([key]) => key) })),
          { id: 'business', label: '业务区块', ids: assets.filter((asset) => asset.kind === 'block').map((asset) => asset.id) },
          { id: 'patterns', label: '交互模式', ids: assets.filter((asset) => asset.kind === 'pattern').map((asset) => asset.id) },
        ];
  const remaining = new Map(assets.map((asset) => [asset.id, asset]));
  const groups = definitions.map(({ id, label, ids }) => {
    const groupAssets = ids.flatMap((key) => {
      const asset = remaining.get(key);
      remaining.delete(key);
      return asset ? [asset] : [];
    });
    return { id, label, assets: groupAssets };
  });
  return [...groups, { id: 'other', label: '其他', assets: [...remaining.values()] }]
    .filter((group) => group.assets.length);
}

export function matchesAsset(asset, search) {
  const text = [
    asset.id, asset.label, assetTitle(asset), asset.summary, asset.publicImport?.exportName, asset.sample, asset.sampleKind, asset.group, ...(asset.imports ?? []),
    ...Object.keys(asset.contract?.props ?? asset.props),
    ...(asset.contract?.emits ?? asset.events ?? []),
  ].join(' ').toLowerCase();
  return search.trim().toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

export const sampleViews = [
  { id: 'preview', label: '样板预览' },
  { id: 'api', label: '组装与验收' },
  { id: 'code', label: '可移植代码' },
];

export const views = [
  { id: 'preview', label: '组件预览' },
  { id: 'variants', label: '变体与状态' },
  { id: 'api', label: '使用规范与 API' },
  { id: 'code', label: '可移植代码' },
];
