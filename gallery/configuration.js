import { assetById, packageOf, packages, views } from './catalog.js';
import { curatedStates, fixtureProps } from './fixtures.js';

export const overlayIds = new Set(['wb-drawer', 'wb-modal', 'wb-feedback-dialog', 'ui-dialog']);
export const defaultWidth = 1280;
export const minWidth = 280;
export const maxWidth = 1920;
export const environmentGroup = '画布与环境';
const defaultState = { id: 'default', label: '默认', props: {} };

export const slotTextDefaults = {
  'wb-button': '创建申请',
  'wb-link': '查看伙伴协议',
  'wb-popover': '服务支持时间为工作日 09:00–18:00。',
};

const propLabel = {
  appearance: '外观', disabled: '禁用', modelValue: '当前值', variant: '变体', size: '尺寸',
  title: '标题', subtitle: '副标题', description: '描述', message: '提示文案', text: '正文',
  placement: '方向', panelSize: '抽屉尺寸', modal: '模态', closeOnEsc: 'Esc 关闭',
  closeOnMask: '点击遮罩关闭', readonly: '只读', showGrid: '显示栅格', actionLabel: '行动按钮',
  actionHref: '行动链接', ariaLabel: '无障碍名称', items: '条目', options: '选项', rows: '数据行',
  label: '标签', expanded: '展开首个面板', content: '内容', open: '打开', drawer: '抽屉样式', slotText: '文案',
};
const enumLabels = {
  primary: '主要', secondary: '次要', text: '文字', icon: '图标', right: '右侧', bottom: '底部',
  default: '默认', light: '浅色', dark: '深色', workbench: 'Workbench', portal: 'Portal',
};
const option = (value) => ({ value, label: enumLabels[value] ?? String(value) });
const scalar = (value) => ['string', 'boolean', 'number'].includes(typeof value);
const serializable = (value) => value === null || scalar(value) || typeof value === 'object';

export function propSpecs(asset) {
  const props = { ...asset.contract?.props };
  if (asset.id === 'wb-collapse') props.expanded = { kind: 'boolean', adapter: true };
  if (asset.id === 'ui-dialog') {
    props.modelValue = { kind: 'boolean', adapter: true };
    props.title = { kind: 'string', adapter: true };
  }
  if (Object.hasOwn(slotTextDefaults, asset.id)) props.slotText = { kind: 'string', adapter: true };
  return props;
}

export function baseProps(asset) {
  const defaults = {};
  for (const [name, spec] of Object.entries(propSpecs(asset))) {
    const value = asset.props[name]?.default;
    if (scalar(value)) defaults[name] = value;
    else if (spec.kind === 'boolean') defaults[name] = false;
  }
  return {
    ...defaults,
    ...(Object.hasOwn(slotTextDefaults, asset.id) ? { slotText: slotTextDefaults[asset.id] } : {}),
    ...fixtureProps[asset.id],
  };
}

export function validProp(spec, value) {
  if (!spec || !serializable(value)) return false;
  if (spec.kind === 'enum') return spec.literals.includes(value);
  if (value === null) return !spec.required;
  const kind = Array.isArray(value) ? 'array' : typeof value;
  return spec.kind.split('|').includes(kind);
}

function canonicalStates(asset) {
  const specs = propSpecs(asset);
  const mappings = { previewSize: 'size', defaultOpen: 'open' };
  const unique = new Set();
  return asset.cases.flatMap((item) => {
    const values = {};
    for (const [raw, value] of Object.entries(item.props ?? item.controls ?? {})) {
      const original = raw.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
      const key = specs[original] ? original : mappings[original] ?? original;
      if (validProp(specs[key], value)) values[key] = value;
    }
    const demoState = item.controls?.demoState;
    if (overlayIds.has(asset.id) && ['open', 'closed'].includes(demoState))
      values.modelValue = demoState === 'open';
    if (asset.id === 'wb-feedback-dialog') {
      const type = demoState;
      if (validProp(specs.type, type)) Object.assign(values, { modelValue: true, type });
    }
    const signature = JSON.stringify(values);
    if (!Object.keys(values).length || unique.has(signature)) return [];
    unique.add(signature);
    return [{ id: item.id, label: item.label, group: item.group, props: values }];
  });
}

export function statesFor(asset) {
  const curated = curatedStates[asset.id];
  const official = canonicalStates(asset);
  if (curated) {
    const base = baseProps(asset);
    const signature = (state) => {
      const props = { ...base, ...state.props };
      return JSON.stringify(Object.entries(props).sort(([left], [right]) => left.localeCompare(right)));
    };
    const seen = new Set(curated.map(signature));
    return [...curated, ...official.filter((item) => {
      const key = signature(item);
      if (curated.some((state) => state.id === item.id) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })];
  }
  if (official.length) return [defaultState, ...official.filter((item) => item.id !== defaultState.id)];

  const specs = propSpecs(asset);
  const name = ['appearance', 'variant', 'type', 'size', 'status'].find((key) => specs[key]?.kind === 'enum');
  if (name) {
    const initial = baseProps(asset)[name];
    return [
      defaultState,
      ...specs[name].literals.filter((value) => value !== initial)
        .map((value) => ({ id: name + '-' + value, label: option(value).label, props: { [name]: value } })),
    ];
  }
  return specs.disabled ? [defaultState, { id: 'disabled', label: '禁用', props: { disabled: true } }] : [defaultState];
}

export function configuredProps(asset, state) {
  return { ...baseProps(asset), ...statesFor(asset).find((item) => item.id === state)?.props };
}

const environmentControls = [
  {
    id: 'viewport-width', label: '画布宽度', type: 'range', target: 'viewport-width',
    min: minWidth, max: maxWidth, marks: [1280, 1024, 768, 390, 320], unit: 'px',
    group: environmentGroup, default: defaultWidth,
  },
  { id: 'theme', label: '预览主题', type: 'select', options: ['light', 'dark'].map(option), group: environmentGroup, default: 'light', presentation: 'segments' },
  { id: 'profile', label: '取值方案', type: 'select', options: ['workbench', 'portal'].map(option), group: environmentGroup, default: 'workbench', presentation: 'segments' },
];

export function inspectorScenario(asset, state) {
  const initial = configuredProps(asset, state);
  const group = '组件属性参数';
  const specs = propSpecs(asset);
  const priority = overlayIds.has(asset.id)
    ? ['modelValue', 'placement', 'size', 'panelSize', 'title', 'drawer', 'modal', 'scope']
    : ['appearance', 'disabled', 'title', 'subtitle', 'text', 'variant', 'modelValue', 'options'];
  const rank = (name) => priority.includes(name) ? priority.indexOf(name) : priority.length;
  const entries = Object.entries(specs).sort(([left], [right]) => rank(left) - rank(right));
  const controls = entries.flatMap(([name, spec]) => {
    const value = initial[name];
    const kind = spec.kind === 'enum' ? 'enum' : typeof value === 'number' && spec.kind.includes('number')
      ? 'number' : typeof value === 'string' && spec.kind.includes('string')
        ? 'string' : typeof value === 'boolean' && spec.kind.includes('boolean')
          ? 'boolean' : spec.kind.split('|').find((item) => item !== 'unknown' && item !== 'function');
    const type = { enum: 'select', string: 'text', boolean: 'boolean', number: 'number', array: 'json', object: 'json' }[kind];
    // These inputs belong to the host adapter/scoped renderer.
    if (!type || (asset.id === 'conversation-history-panel' && name === 'anchor') ||
      (asset.id === 'business-overlay-host' && name === 'region') ||
      (asset.id === 'agreement-assistant-panel' && name === 'adapter')) return [];
    const label = overlayIds.has(asset.id) && name === 'modelValue' ? '打开浮层' : (propLabel[name] ?? name);
    return [{
      id: name, label, type,
      description: [name, spec.kind === 'enum' ? spec.literals.join(' / ') : spec.kind,
        spec.required ? '必填' : '', spec.adapter ? 'Studio 示例配置' : ''].filter(Boolean).join(' · '),
      options: spec.literals?.map(option),
      default: value, kind: spec.kind, required: spec.required, group,
    }];
  });
  const environment = environmentControls.map((control) => control.id === 'profile'
    ? { ...control, default: packageOf(asset).id === 'portal' ? 'portal' : 'workbench' }
    : control);
  return { id: asset.id, states: statesFor(asset), controls: [...environment, ...controls] };
}

export function readConfig(url) {
  const query = url.searchParams;
  let legacyId;
  try { legacyId = decodeURIComponent(url.hash.slice(1)); } catch { /* Ignore a malformed legacy link. */ }
  const asset = assetById(query.get('id') || legacyId)
    ?? assetById((packages.find((pkg) => [pkg.id, pkg.name].includes(query.get('package'))) ?? packages[0]).first);
  const states = statesFor(asset);
  const state = states.find((item) => item.id === query.get('state'))?.id ?? states[0].id;
  const specs = propSpecs(asset);
  let overrides = {};
  try {
    const raw = JSON.parse(query.get('props') ?? '{}');
    overrides = Object.fromEntries(Object.entries(raw).filter(([key, value]) =>
      Object.hasOwn(specs, key) && validProp(specs[key], value)));
  } catch { /* A missing or malformed prop payload uses the fixture. */ }
  const width = Number(query.get('width'));
  return {
    id: asset.id, state, props: { ...configuredProps(asset, state), ...overrides },
    theme: query.get('theme') === 'dark' ? 'dark' : 'light',
    valueProfile: ['portal', 'workbench'].includes(query.get('valueProfile'))
      ? query.get('valueProfile') : (packageOf(asset).id === 'portal' ? 'portal' : 'workbench'),
    width: width >= minWidth && width <= maxWidth ? Math.round(width) : null,
    view: views.find((item) => item.id === query.get('view'))?.id ?? 'preview',
  };
}

export function writeConfig(url, config) {
  const next = new URL(url);
  const asset = assetById(config.id);
  const initial = configuredProps(asset, config.state);
  const overrides = Object.fromEntries(Object.entries(config.props).filter(([key, value]) =>
    JSON.stringify(value) !== JSON.stringify(initial[key])));
  const entries = {
    package: packageOf(asset).id, id: config.id, state: config.state,
    theme: config.theme, valueProfile: config.valueProfile,
    view: config.view === 'preview' ? null : config.view, width: config.width,
    props: Object.keys(overrides).length ? JSON.stringify(overrides) : null,
  };
  for (const [key, value] of Object.entries(entries)) {
    if (value === null) next.searchParams.delete(key);
    else next.searchParams.set(key, value);
  }
  next.hash = '';
  return next;
}

export function applyEnvironment({ theme, valueProfile }) {
  const { dataset } = document.documentElement;
  dataset.theme = theme;
  dataset.wbTheme = theme;
  dataset.wbProfile = valueProfile;
}
