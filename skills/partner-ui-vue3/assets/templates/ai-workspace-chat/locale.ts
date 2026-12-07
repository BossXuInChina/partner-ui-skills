import type {
  ChatSuggestionPill,
  MessagePromptsResolver,
  WelcomeBusinessEntry,
} from 'huawei-partner-ai-ui';

export const text = {
  title: '经营助手工作台',
  description: '查看重点经营事项，并使用 AI 分析当前记录。',
  assistant: '打开 AI 助手',
  insights: '经营洞察',
  records: '经营事项',
  filter: '事项状态',
  selected: '已选',
  ask: '问问 AI',
  askSelected: '分析所选事项',
  summaryQuery: '总结当前经营事项',
  recordQuery: '这项经营事项需要怎么跟进？',
  review: '标记已跟进',
  loadError: '经营事项暂时无法加载。',
  renderError: '助手内容暂时无法加载。',
  actionError: '更新事项失败。',
  navigationError: '该入口暂不可用。',
  retry: '重试',
  unsupported: '暂不支持此内容。',
  loadingAssistant: '正在加载助手…',
  tabs: [
    { value: 'home', label: '首页' },
    { value: 'operations', label: '经营' },
  ],
  sites: [{ value: 'partner', label: '企业伙伴网站' }],
  crumbs: [
    { id: 'home', label: '首页', href: '#' },
    { id: 'operations', label: '经营助手工作台' },
  ],
  filters: [
    { value: 'all', label: '全部' },
    { value: 'attention', label: '待跟进' },
    { value: 'reviewed', label: '已跟进' },
  ],
  statuses: { attention: '待跟进', reviewed: '已跟进' },
  columns: [
    { key: 'name', field: 'name', title: '事项' },
    { key: 'owner', field: 'owner', title: '负责人' },
    { key: 'status', field: 'status', title: '状态' },
  ],
};

export const welcome: WelcomeBusinessEntry[] = [
  { id: 'overview', title: '经营概览', description: '汇总当前经营事项', query: text.summaryQuery },
  { id: 'next', title: '跟进建议', description: '整理待跟进事项的下一步', query: text.askSelected },
];
export const pills: ChatSuggestionPill[] = [
  { id: 'summary', label: '总结经营事项', query: text.summaryQuery },
];
export const prompts: MessagePromptsResolver = () => [
  { id: 'priority', label: '哪些事项最紧急？' },
];
