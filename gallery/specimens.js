import { defineComponent, h, ref, useId, watch } from 'vue';
import { useBubbleEventFn } from '@opentiny/tiny-robot';
import * as Workbench from '@workbench/ui-vue3';
import * as AiUi from 'huawei-partner-ai-ui';
import * as Portal from 'huawei-partner-portal-ui';
import { assetTitle } from './catalog.js';
import { overlayIds, propSpecs, validProp } from './configuration.js';
import { agreements, chatReplyParts, chatState, fixtureProps, phase2Agreements } from './fixtures.js';
import portalBanner from './media/portal-banner.webp';

const registries = {
  '@workbench/ui-vue3': Workbench,
  'huawei-partner-ai-ui': AiUi,
  'huawei-partner-portal-ui': Portal,
};
const {
  WorkbenchButton, WorkbenchCollapseItem, WorkbenchContentSection, WorkbenchForm,
  WorkbenchFormItem, WorkbenchIcon, WorkbenchInput, WorkbenchTable, WorkbenchTopNav,
} = Workbench;

const triggerLabels = {
  'wb-drawer': '编辑服务通知',
  'wb-modal': '编辑联系人',
  'wb-feedback-dialog': '查看导入结果',
  'ui-dialog': '更新续签负责人',
};

function demoAdapter() {
  return {
    async *stream(query, signal) {
      const parts = query === '查询待续签协议'
        ? [...chatReplyParts.slice(0, 2), { type: 'agreement-table', agreements: phase2Agreements, total: phase2Agreements.length }]
        : chatReplyParts;
      for (const part of parts) {
        signal.throwIfAborted();
        yield part.type === 'text' ? { kind: 'text', text: part.text } : { kind: 'part', part };
      }
    },
    async updateAgreement(id, patch) {
      return { ...phase2Agreements.find((item) => item.id === id), ...patch };
    },
    async renewAgreement(id) {
      return { ...phase2Agreements.find((item) => item.id === id), status: '已续签' };
    },
  };
}

function button(text, onClick, attrs = {}) {
  return h(WorkbenchButton, { appearance: 'secondary', onClick, ...attrs }, () => text);
}

// ChatPanel presents these two public business components through the Robot renderer API.
// Intent clarification and sources are already handled by the package.
const ChatBusinessPart = defineComponent({
  props: { message: Object, contentIndex: Number },
  setup(props) {
    const emit = useBubbleEventFn();
    return () => {
      const part = AiUi.resolveChatContent(props.message)[props.contentIndex];
      if (part?.type === 'ai-summary') return h(AiUi.AiSummaryCard, { text: part.text });
      if (part?.type === 'business-navigation') return h(AiUi.BusinessNavigationCard, {
        title: part.title, description: part.description, target: part.target,
        onNavigate: (target) => emit({ name: 'workspace:navigate', payload: target }),
      });
    };
  },
});
const chatRenderers = [{
  find: (message, part) => message.role === 'assistant' && ['ai-summary', 'business-navigation'].includes(part.type),
  renderer: ChatBusinessPart,
  priority: 20,
}];

function sidebarFrame(theme, { windowMode = 'sidebar', fullscreen } = {}, children, frameRef) {
  return h('div', {
    class: 'partner-ai specimen-ai-sidebar',
    'data-assistant-window': windowMode,
    'data-window-mode': windowMode,
    'data-fullscreen': fullscreen,
    'data-wb-theme': theme,
    ref: frameRef,
  }, h('div', { 'data-assistant-window-content': '' }, children));
}

function workspaceNav() {
  return h(WorkbenchTopNav, {
    brandTitle: 'PWP伙伴工作台', alignment: 'edges', showSiteSwitcher: false, activeTab: 'agreements',
    tabs: [{ value: 'home', label: '首页' }, { value: 'agreements', label: '伙伴协议' }],
  });
}

function workspaceContent({ action, onOpen, feedback } = {}) {
  return h('main', { class: 'specimen-ai-workspace-body' }, h(WorkbenchContentSection, {
    title: '伙伴协议续签作业区',
  }, {
    actions: action,
    default: () => [
      h('p', { class: 'specimen-form-intro' }, '查看待续签协议，核对伙伴、负责人和到期时间。'),
      h(AiUi.AgreementTable, { agreements: phase2Agreements, onOpen }),
      feedback ? h('output', { class: 'specimen-ai-feedback', role: 'status' }, feedback) : null,
    ],
  }));
}

function workspacePage(region, content, page = false) {
  return h('div', {
    class: ['specimen-ai-workspace', 'specimen-ai-overlay', { 'specimen-business-page': page }],
  }, [
    workspaceNav(),
    h('div', { ref: region, class: 'specimen-ai-region' }, workspaceContent(content)),
  ]);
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

function overlayPage(asset, Component, bound, change, draft, updateDraft, feedback, region, compact) {
  const open = () => {
    if (compact && bound.scope === 'region') region.value?.scrollIntoView({ block: 'center', inline: 'nearest' });
    change('modelValue', true);
  };
  const close = () => change('modelValue', false);
  const trigger = () => button(triggerLabels[asset.id], open, { appearance: compact ? 'secondary' : 'primary' });
  const aiDialog = asset.id === 'ui-dialog';
  const panel = aiDialog
    ? (bound.modelValue ? h(Component, {
        titleId: bound.titleId, scope: bound.scope, drawer: bound.drawer, theme: bound.theme, onClose: close,
      }, () => h('div', { class: ['specimen-ai-dialog', { 'specimen-ai-dialog--variant': compact }] }, [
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
  if (aiDialog) return h(AiUi.BusinessOverlayHost, { region: region.value }, () => [
    compact && bound.scope !== 'region' ? h('div', [trigger()]) : workspacePage(region, { action: trigger }, !compact),
    panel,
  ]);
  if (compact) return [
    h('div', { class: 'specimen-actions' }, [trigger(), h('output', { role: 'status' }, feedback.value)]),
    panel,
  ];
  const page = h('div', { class: 'specimen-business-page', ref: region }, [
    h(WorkbenchTopNav, {
      brandTitle: 'PWP伙伴工作台', alignment: 'edges', showSiteSwitcher: false,
      activeTab: 'agreements', tabs: [{ value: 'agreements', label: '伙伴协议' }],
    }),
    h('main', { class: 'specimen-business-body' }, [
      h(WorkbenchContentSection, { title: '协议服务管理' }, {
        actions: trigger,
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
  return [page, panel];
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
    case 'portal-text-action':
      return { default: () => bound.slotText };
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
  props: { asset: { type: Object, required: true }, values: { type: Object, required: true }, theme: String, variantPreview: Boolean },
  emits: ['change'],
  setup(props, { emit }) {
    const feedback = ref('');
    const instanceId = useId();
    const region = ref(null);
    const anchor = ref(null);
    const historyMounted = ref(false);
    const agreementAssistant = ref(null);
    const draft = ref({ name: '林青', department: '渠道合作部', email: 'lin@example.test' });
    const local = ref({});
    const adapter = demoAdapter();
    const historySnapshots = new Map();
    const memoryHistory = {
      read: async (namespace) => JSON.parse(historySnapshots.get(namespace) ?? 'null'),
      write: async (namespace, snapshot) => { historySnapshots.set(namespace, JSON.stringify(snapshot)); },
    };
    let nextTask = 1;
    let nextTurn = 1;
    function change(name, value) {
      if (validProp(propSpecs(props.asset)[name], value)) emit('change', name, value);
      else local.value = { ...local.value, [name]: value };
    }
    function notice(value) {
      feedback.value = value?.label ?? '已触发示例操作';
    }
    function navigate(target) {
      const query = target?.params?.query;
      notice({ label: query ? '已选择伙伴协议续签作业区 · ' + query : '已选择伙伴协议续签作业区' });
    }
    const openAgreement = (agreement) => notice({ label: '已选择协议：' + agreement.name });
    const status = () => feedback.value
      ? h('output', { role: 'status', class: 'specimen-ai-feedback' }, feedback.value)
      : null;

    watch(() => props.values.autoStart, (autoStart) => {
      if (autoStart) agreementAssistant.value?.start();
    });

    function chatEvents(bound) {
      const messages = bound.messages;
      const update = (state) => {
        for (const [name, value] of Object.entries(state)) change(name, value);
      };
      return {
        onSend: (query) => {
          const { messages: turn, ...state } = chatState('completed', query, nextTurn++);
          update({ ...state, messages: [...messages, ...turn] });
        },
        onNewConversation: () => update(chatState('welcome')),
        onAbort: (snapshot) => {
          const index = snapshot?.messageIndex ?? messages.length - 1;
          update({
            processing: false, aborted: true,
            messages: messages.map((message, i) => i === index && message.role === 'assistant'
              ? { ...message, content: snapshot?.parts ?? message.content, loading: false, state: { completion: 'aborted' } }
              : message),
          });
        },
        onRetry: () => {
          const { messages: reply, ...state } = chatState('completed');
          update({ ...state, messages: [...messages.slice(0, -1), { ...reply[1], id: messages.at(-1)?.id }] });
        },
        onEvent: (event) => { if (event.name === 'workspace:navigate') navigate(event.payload); },
      };
    }

    function historyPanel(bound, update, Component = AiUi.ConversationHistoryPanel) {
      if (!anchor.value || (!bound.open && !historyMounted.value)) return null;
      return h(Component, {
        ...bound, anchor: anchor.value,
        select: async (id) => { update('selected', id); return true; },
        remove: async (id) => { update('records', bound.records.filter((item) => item.id !== id)); return true; },
        clear: async () => { update('records', []); return true; },
        pin: (id) => update('records', bound.records.map((item) => item.id === id ? { ...item, pinned: !item.pinned } : item)),
        onClose: () => update('open', false),
        onClosed: () => { historyMounted.value = false; },
        onVnodeMounted: () => { historyMounted.value = true; },
        onReload: () => { update('readFailed', false); update('error', ''); },
      });
    }

    function showHistory(element, open, update) {
      anchor.value = element;
      update('open', !open);
    }
    function registerHistoryAnchor(frame) {
      anchor.value = frame?.querySelector('.chat-toolbar-action[aria-haspopup="dialog"]') ?? null;
    }

    return () => {
      const { asset, values, theme, variantPreview } = props;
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
        if (variantPreview && asset.id === 'ui-dialog') componentProps.titleId = instanceId;
        return overlayPage(asset, Component, componentProps, change, draft.value,
          (key, value) => { draft.value[key] = value; }, feedback, region, variantPreview);
      }

      if (asset.source === 'huawei-partner-portal-ui') {
        return h(Component, componentProps, portalSlots(asset.id, bound));
      }

      if (asset.source === 'huawei-partner-ai-ui') {
        const updateLocal = (name, value) => { local.value = { ...local.value, [name]: value }; };
        const welcome = { ...fixtureProps['chat-panel'], ...chatState('welcome'), closable: false };
        const sidebarControls = {
          onFullscreenChange: (value) => change('fullscreen', value),
          onWindowModeChange: (mode) => change('windowMode', mode),
        };
        if (asset.id === 'chat-panel') {
          const events = chatEvents(bound);
          const history = { ...fixtureProps['conversation-history-panel'], ...local.value.history, open: bound.historyOpen };
          const updateHistory = (name, value) => name === 'open'
            ? change('historyOpen', value)
            : updateLocal('history', { ...local.value.history, [name]: value });
          return h('div', { class: 'specimen-ai-sidebar-sample' }, [
            sidebarFrame(theme, bound, [
              local.value.closed ? button('打开企业 AI 助手', () => updateLocal('closed', false))
                : h(Component, {
                  ...componentProps, ...events, ...sidebarControls,
                  renderers: bound.renderers ?? chatRenderers,
                  onClose: () => {
                    updateLocal('closed', true);
                    change('historyOpen', false);
                    historyMounted.value = false;
                  },
                  onHistoryOpen: (element) => showHistory(element, bound.historyOpen, updateHistory),
                }),
              historyPanel(history, updateHistory),
            ], registerHistoryAnchor),
            // The Phase 2 package hides the native request-retry action.
            !local.value.closed && bound.messages.at(-1)?.state?.completion === 'error'
              ? button('重试示例', events.onRetry, { class: 'specimen-ai-sample-action' })
              : null,
            status(),
          ]);
        }
        if (asset.id === 'conversation-history-panel') {
          return sidebarFrame(theme, {}, [
            h(AiUi.ChatPanel, {
              ...welcome, historyAvailable: true, historyOpen: bound.open,
              onHistoryOpen: (element) => showHistory(element, bound.open, change),
            }),
            historyPanel(bound, change, Component),
          ], registerHistoryAnchor);
        }
        if (asset.id === 'agreement-assistant-panel') {
          return sidebarFrame(theme, bound, h(Component, {
            ...componentProps, ...sidebarControls, adapter,
            key: bound.historyOptions?.namespace,
            historyOptions: { namespace: 'studio-preview', ...bound.historyOptions, storage: memoryHistory },
            ref: agreementAssistant, 'data-wb-theme': theme,
          }));
        }
        if (asset.id === 'assistant-host-layout') {
          const chat = { ...welcome, ...local.value };
          return h('div', { class: 'specimen-ai-workspace specimen-ai-host' }, h(Component, componentProps, {
            navigation: workspaceNav,
            default: () => workspaceContent({
              action: () => button(bound.open ? '收起助手' : '打开助手', () => change('open', !bound.open)),
              onOpen: openAgreement,
              feedback: feedback.value,
            }),
            assistant: (host) => h('div', { class: 'partner-ai', 'data-wb-theme': theme }, h(AiUi.ChatPanel, {
              ...chat, ...chatEvents(chat), renderers: chatRenderers,
              closable: true, onClose: () => change('open', false),
              windowMode: host.windowMode, fullscreen: host.fullscreen, sidebarBehavior: host.sidebarBehavior,
              onFullscreenChange: host.toggleFullscreen, onWindowModeChange: host.switchMode,
              onWindowDragStart: host.dragStart, onWindowDragKeydown: host.dragKeydown,
            })),
          }));
        }
        if (asset.id === 'business-overlay-host') {
          componentProps.region = region.value;
          return h(Component, componentProps, () => [
            workspacePage(region, {
              action: () => button('打开作业区浮层', () => updateLocal('open', true)),
              onOpen: openAgreement,
              feedback: feedback.value,
            }),
            local.value.open ? h(AiUi.UiDialog, {
              scope: 'region', drawer: true, titleId: 'host-dialog-title', onClose: () => updateLocal('open', false),
            }, () => h('section', { class: 'specimen-ai-dialog' }, [
              h('h2', { id: 'host-dialog-title' }, '续签材料核对'),
              h('p', '请在提交评审前核对续签范围、原协议和双方负责人。'),
              button('关闭', () => updateLocal('open', false), { 'data-initial-focus': '' }),
            ])) : null,
          ]);
        }

        if (asset.id === 'workspace-smart-tabs') {
          const { tag, items } = fixtureProps['workspace-smart-card'];
          return h('section', { class: 'specimen-ai-workspace-card specimen-ai-tabs' }, [
            h('h2', '伙伴协议续签'),
            h(Component, componentProps, {
              panel: ({ item }) => h('div', { class: 'specimen-ai-tab-panel' },
                item.value === 'overview'
                  ? h(AiUi.WorkspaceSmartCard, { title: '智慧续签概览', tag, items, onNavigate: navigate })
                  : h(AiUi.AgreementTable, { agreements: phase2Agreements, onOpen: openAgreement })),
            }),
            status(),
          ]);
        }
        if (asset.id === 'workspace-smart-card') {
          return h('div', { class: bound.variant === 'embedded' ? 'specimen-ai-workspace-card' : 'specimen-ai-workspace' }, [
            h(Component, {
              ...componentProps, onNavigate: navigate, onActivate: () => notice({ label: '已选择续签跟进建议' }),
            }),
            status(),
          ]);
        }
        if (asset.id === 'agreement-table') {
          return h('div', { class: 'specimen-ai-agreement-table' }, [
            h(Component, { ...componentProps, onOpen: openAgreement }), status(),
          ]);
        }
        if (['workspace-smart-tag', 'workspace-smart-icon', 'ai-icon', 'ai-icon-provider'].includes(asset.id)) {
          const slots = asset.id === 'ai-icon-provider' ? { default: () => h(AiUi.AiIcon, { name: 'smart.mark' }) } : undefined;
          if (asset.id === 'workspace-smart-tag') componentProps.onActivate = notice;
          return h('div', { class: 'specimen-ai-inline' }, [h(Component, componentProps, slots), status()]);
        }

        if (asset.id === 'intent-clarification') componentProps.onSelect = notice;
        if (asset.id === 'business-navigation-card') componentProps.onNavigate = navigate;
        if (asset.id === 'message-action-button') componentProps.onActivate = () => notice({ label: bound.label });
        return h('div', {
          class: 'partner-ai partner-ai-card-theme specimen-ai-reply',
          'data-wb-theme': theme,
        }, [
          asset.id === 'ai-toast'
            ? h('div', { class: 'specimen-ai-reply-action' }, button('显示提示', () => change('modelValue', true)))
            : null,
          asset.id === 'message-action-button'
            ? h('div', { class: 'specimen-ai-reply-action' }, h(Component, componentProps))
            : h(Component, componentProps),
          status(),
        ]);
      }

      switch (asset.id) {
        case 'wb-button':
          componentProps.onClick = () => { feedback.value = '申请已创建'; };
          break;
        case 'wb-scrollbar':
          componentProps.class = 'specimen-scrollbar';
          break;
        case 'wb-radio':
          if (variantPreview) componentProps.name = `${bound.name}-${instanceId}`;
          break;
        case 'wb-management-form-modal':
          return h('div', [button('编辑伙伴资料', () => change('modelValue', true)), h(Component, componentProps)]);
        case 'wb-nested-confirmation':
          componentProps.onRequestCloseParent = () => change('parentOpen', false);
          componentProps.onRequestCloseChild = () => change('childOpen', false);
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
