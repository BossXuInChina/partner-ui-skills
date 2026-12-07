import { defineComponent, h, ref } from 'vue';
import * as Workbench from '@workbench/ui-vue3';
import * as AiUi from 'huawei-partner-ai-ui';
import * as Portal from 'huawei-partner-portal-ui';
import { assetTitle } from './catalog.js';
import { overlayIds, propSpecs, validProp } from './configuration.js';
import { agreements } from './fixtures.js';
import portalBanner from './media/portal-banner.webp';

const registries = {
  '@workbench/ui-vue3': Workbench,
  'huawei-partner-ai-ui': AiUi,
  'huawei-partner-portal-ui': Portal,
};
const {
  WorkbenchButton, WorkbenchCard, WorkbenchCollapseItem, WorkbenchContentSection, WorkbenchForm,
  WorkbenchFormItem, WorkbenchIcon, WorkbenchInput, WorkbenchTable, WorkbenchTopNav,
} = Workbench;

const triggerLabels = {
  'wb-drawer': '编辑服务通知',
  'wb-modal': '编辑联系人',
  'wb-feedback-dialog': '查看导入结果',
  'ui-dialog': '更新续签负责人',
};

export function demoAdapter() {
  return {
    async *stream() {
      yield {
        kind: 'part',
        part: { type: 'ai-summary', text: '未来 30 天内有 3 份协议待续签，建议优先核对华东区伙伴。' },
      };
    },
    async updateAgreement(id, patch) {
      return { ...agreements.find((item) => item.id === id), ...patch };
    },
    async renewAgreement(id) {
      return { ...agreements.find((item) => item.id === id), status: '已续签' };
    },
  };
}

function button(text, onClick, attrs = {}) {
  return h(WorkbenchButton, { appearance: 'secondary', onClick, ...attrs }, () => text);
}

function projectFields(draft, readonly, update) {
  return h(
    WorkbenchForm,
    { title: '通知联系人', titleVisible: false, model: draft, mode: readonly ? 'readonly' : 'editable' },
    () => [
      ['name', '联系人'],
      ['department', '部门'],
      ['email', '接收邮箱'],
    ].map(([key, label]) =>
      h(WorkbenchFormItem, { key, prop: key, label }, () =>
        h(WorkbenchInput, {
          modelValue: draft[key], ariaLabel: label,
          'onUpdate:modelValue': (value) => update(key, value),
        })),
    ),
  );
}

function overlayPage(asset, Component, bound, change, draft, updateDraft, feedback, region) {
  const open = () => change('modelValue', true);
  const close = () => change('modelValue', false);
  const panel = asset.id === 'ui-dialog'
    ? (bound.modelValue ? h(Component, {
        titleId: bound.titleId, scope: bound.scope, drawer: bound.drawer, theme: bound.theme, onClose: close,
      }, () => h('div', { class: 'specimen-ai-dialog' }, [
        h('h2', { id: bound.titleId }, bound.title),
        h('p', '这项变更将同步到伙伴协议的续签记录。'),
        projectFields(draft, false, updateDraft),
        h('div', { class: 'specimen-actions' }, [button('取消', close), button('保存', close, { appearance: 'primary' })]),
      ])) : null)
    : h(Component, {
        ...bound, onAction: (action) => {
          if (action?.id === 'save') feedback.value = '已保存到当前预览';
        },
      }, ['wb-drawer', 'wb-modal'].includes(asset.id) ? {
        default: () => [
          h('p', { class: 'specimen-form-intro' }, asset.id === 'wb-drawer'
            ? '设置协议到期提醒的接收范围和联系人。'
            : '更新伙伴联系人信息，供续签和服务通知使用。'),
          projectFields(draft, bound.readonly, updateDraft),
        ],
      } : undefined);
  const page = h('div', { class: 'specimen-business-page', ref: region }, [
    h(WorkbenchTopNav, {
      brandTitle: '伙伴工作台', alignment: 'edges', showSiteSwitcher: false,
      activeTab: 'agreements', tabs: [{ value: 'agreements', label: '伙伴协议' }],
    }),
    h('main', { class: 'specimen-business-body' }, [
      h(WorkbenchContentSection, { title: '协议服务管理' }, {
        actions: () => button(triggerLabels[asset.id], open, { appearance: 'primary' }),
        default: () => [
          h('p', { class: 'specimen-form-intro' }, '查看当前协议状态，维护续签提醒与服务联系人。'),
          h(WorkbenchTable, {
            caption: '核心伙伴协议',
            columns: [
              { key: 'partner', field: 'partner', title: '伙伴名称', fluid: true },
              { key: 'status', field: 'status', title: '状态' },
              { key: 'owner', field: 'owner', title: '负责人' },
            ],
            rows: agreements, rowKey: 'id',
          }),
          h('output', { role: 'status' }, feedback.value),
        ],
      }),
    ]),
  ]);
  return asset.id === 'ui-dialog'
    ? h(AiUi.BusinessOverlayHost, { region: region.value }, () => [page, panel])
    : [page, panel];
}

function workbenchSlots(id, bound, change) {
  switch (id) {
    case 'wb-button':
      return {
        default: () => bound.slotText,
        ...(bound.appearance === 'icon' ? { icon: () => h(WorkbenchIcon, { name: '/ic_public_link_line#2:201', size: 16 }) } : {}),
      };
    case 'wb-link':
      return { default: () => bound.slotText };
    case 'wb-badge':
      return { default: () => button('待办事项') };
    case 'wb-carousel':
      return { slide: ({ item }) => h('article', { class: 'specimen-slide' }, [h('h3', item.title), h('p', item.text)]) };
    case 'wb-collapse':
      return { default: () => [
        h(WorkbenchCollapseItem, { title: '最近活动', modelValue: bound.expanded ?? true,
          'onUpdate:modelValue': (value) => change('expanded', value) }, () => h('p', '已更新续签提醒设置。')),
        h(WorkbenchCollapseItem, { title: '协议信息' }, () => h('p', agreements[0].name)),
      ] };
    case 'wb-dropdown':
      return { default: () => '显示设置', trigger: () => '显示设置' };
    case 'wb-tooltip':
    case 'wb-popover':
    case 'wb-popconfirm':
      return {
        trigger: ({ aria, open } = {}) => button(
          id === 'wb-popconfirm' ? '撤回申请' : '查看说明',
          id === 'wb-tooltip' ? undefined : () => change('open', !open),
          aria,
        ),
        ...(id === 'wb-popover' ? { default: () => h('p', bound.slotText) } : {}),
      };
    case 'wb-card':
    case 'wb-content-section':
    case 'wb-company-profile-shell':
    case 'wb-expand-card':
    case 'wb-record-card':
    case 'wb-sectioned-editor':
      return { default: () => h('p', { class: 'specimen-form-intro' }, '定期核对合作范围与联系人信息，以便在协议到期前完成续签。') };
    case 'wb-draft-list-filter':
      return { default: () => h(WorkbenchInput, { placeholder: '输入伙伴名称', ariaLabel: '伙伴名称' }) };
    case 'wb-form':
      return { default: () => ['name', 'department', 'email'].map((name, index) =>
        h(WorkbenchFormItem, { key: name, prop: name, label: ['联系人', '部门', '接收邮箱'][index] }, () =>
          h(WorkbenchInput, {
            modelValue: bound.model?.[name],
            'onUpdate:modelValue': (value) => change('model', { ...bound.model, [name]: value }),
          }))) };
    case 'wb-media-card':
      return { media: () => h('img', { src: portalBanner, alt: '', class: 'specimen-artwork' }) };
    case 'wb-scrollbar':
      return { default: () => h('ul', { class: 'specimen-scroll-list' },
        Array.from({ length: 18 }, (_, i) => h('li', { key: i }, `项目 ${i + 1} · 伙伴服务工单`))) };
    case 'wb-record-workspace':
      return { default: () => agreements.map((item) => h(Workbench.WorkbenchRecordCard,
        { key: item.id, title: item.name, status: item.status, selectable: true }, () => item.partner)) };
    default:
      return undefined;
  }
}

function portalSlots(id, bound) {
  switch (id) {
    case 'portal-hero':
      return { media: () => h('img', { src: portalBanner, alt: '', class: 'specimen-artwork' }) };
    case 'portal-floor':
      return { default: () => h('div', { class: 'specimen-floor-content' }, [
        h('h3', bound.modelValue === 'tech' ? '解决方案架构师' : '销售经理'),
        h('p', '查看岗位能力要求、学习地图与认证课程。'),
      ]) };
    case 'portal-site-layout':
      return { default: () => h(Portal.PortalHero,
        { title: '华为伙伴能力发展与赋能中心', subtitle: '探索能力发展和认证课程。' }) };
    default:
      return undefined;
  }
}

export default defineComponent({
  name: 'ConsumerSpecimen',
  props: { asset: { type: Object, required: true }, values: { type: Object, required: true } },
  emits: ['change'],
  setup(props, { emit }) {
    const feedback = ref('');
    const region = ref(null);
    const anchor = ref(null);
    const draft = ref({ name: '林青', department: '渠道合作部', email: 'lin@example.test' });
    const local = ref({});
    const adapter = demoAdapter();
    let nextTask = 1;
    function change(name, value) {
      if (validProp(propSpecs(props.asset)[name], value)) emit('change', name, value);
      else local.value = { ...local.value, [name]: value };
    }
    function notice(value) {
      feedback.value = value?.label ?? value?.target ?? '已触发示例操作';
    }

    return () => {
      const { asset, values } = props;
      const Component = registries[asset.publicImport.moduleName]?.[asset.publicImport.exportName];
      if (!Component) throw new Error('Missing locked export ' + asset.publicImport.exportName);
      const bound = { ...values, ...local.value };
      const componentProps = { ...values };
      for (const [name, spec] of Object.entries(propSpecs(asset))) {
        if (spec.adapter && !overlayIds.has(asset.id)) delete componentProps[name];
      }
      for (const event of asset.contract?.emits ?? []) {
        if (!event.startsWith('update:')) continue;
        const key = event.slice(7).replace(/-([a-z])/g, (_, char) => char.toUpperCase());
        componentProps['onUpdate:' + event.slice(7)] = (value) => change(key, value);
      }
      if (overlayIds.has(asset.id)) {
        return overlayPage(asset, Component, componentProps, change, draft.value,
          (key, value) => { draft.value[key] = value; }, feedback, region);
      }

      if (asset.source === 'huawei-partner-portal-ui') {
        return h(Component, componentProps, portalSlots(asset.id, bound));
      }

      if (asset.source === 'huawei-partner-ai-ui') {
        let slots;
        if (asset.id === 'conversation-history-panel') {
          if (!anchor.value) componentProps.open = false;
          Object.assign(componentProps, {
            anchor: anchor.value,
            select: async (id) => { change('selected', id); return true; },
            remove: async (id) => { change('records', bound.records.filter((item) => item.id !== id)); return true; },
            clear: async () => { change('records', []); return true; },
            onClose: () => change('open', false),
          });
          return h('div', { class: 'partner-ai specimen-ai' }, [
            h('span', { ref: anchor }, button('打开历史会话', () => change('open', !bound.open))),
            anchor.value ? h(Component, componentProps) : null,
          ]);
        }
        if (asset.id === 'agreement-assistant-panel') {
          componentProps.adapter = adapter;
          componentProps.historyOptions = { namespace: 'studio-preview', storage: { read: async () => null, write: async () => {} } };
        }
        if (asset.id === 'assistant-host-layout') {
          slots = {
            default: () => h(WorkbenchCard, {}, () => '当前作业区 · 伙伴协议管理'),
            assistant: () => h(AiUi.AiSummaryCard, { text: '有 3 份协议需要在本月续签。' }),
          };
        }
        if (asset.id === 'business-overlay-host') {
          componentProps.region = region.value;
          slots = { default: () => h('div', { ref: region, class: 'specimen-overlay-host' }, [
            button('打开作业区浮层', () => change('open', true)),
            local.value.open ? h(AiUi.UiDialog, {
              scope: 'region', titleId: 'host-dialog-title', onClose: () => change('open', false),
            }, () => h('section', { class: 'specimen-ai-dialog' }, [
              h('h2', { id: 'host-dialog-title' }, '作业区浮层'),
              button('关闭', () => change('open', false)),
            ])) : null,
          ]) };
        }
        if (asset.id === 'ai-icon-provider') slots = { default: () => h(AiUi.AiIcon, { name: 'smart.mark' }) };
        if (asset.id === 'intent-clarification') componentProps.onSelect = notice;
        if (asset.id === 'workspace-smart-card' || asset.id === 'business-navigation-card') {
          componentProps.onNavigate = notice;
          componentProps.onEvent = (event) => notice(event?.payload);
        }
        if (asset.id === 'message-action-button') componentProps.onAction = notice;
        return h('div', {
          class: ['partner-ai', 'partner-ai-card-theme', 'specimen-ai',
            { 'specimen-ai--shell': ['chat-panel', 'agreement-assistant-panel', 'assistant-host-layout'].includes(asset.id) }],
        }, [
          asset.id === 'ai-toast' ? button('显示提示', () => change('modelValue', true)) : null,
          h(Component, componentProps, slots),
          feedback.value ? h('output', { role: 'status' }, feedback.value) : null,
        ]);
      }

      switch (asset.id) {
        case 'wb-button':
          componentProps.onClick = () => { feedback.value = '申请已创建'; };
          break;
        case 'wb-scrollbar':
          componentProps.class = 'specimen-scrollbar';
          break;
        case 'wb-management-form-modal':
          return h('div', [button('编辑伙伴资料', () => change('modelValue', true)), h(Component, componentProps)]);
        case 'wb-nested-confirmation':
          return h('div', [button('编辑续签申请', () => change('parentOpen', true)), h(Component, componentProps)]);
        case 'wb-message':
          return h('div', [button('显示全局提示', () => change('modelValue', true)), h(Component, componentProps)]);
        case 'wb-notification':
          componentProps.onDismiss = ({ id }) => change('items', bound.items.filter((item) => item.id !== id));
          break;
        case 'wb-followup-rows':
          Object.assign(componentProps, {
            onAdd: () => change('rows', [...bound.rows, { id: 'studio-task-' + nextTask++, name: '', member: [] }]),
            onDelete: (id) => change('rows', bound.rows.filter((row) => row.id !== id)),
            'onUpdate-field': (id, key, value) => change('rows', bound.rows.map((row) => row.id === id ? { ...row, [key]: value } : row)),
          });
          break;
      }
      const slots = workbenchSlots(asset.id, bound, change);
      const specimen = h(Component, componentProps, slots);
      return h('div', {
        class: ['specimen-instance', { 'specimen-instance--float': ['wb-popover', 'wb-tooltip', 'wb-popconfirm', 'wb-dropdown'].includes(asset.id) }],
      }, [
        specimen,
        feedback.value ? h('output', { role: 'status' }, feedback.value) : null,
      ]);
    };
  },
});
