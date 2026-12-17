import portalBanner from './media/portal-banner.webp';
import portalCourse from './media/portal-course.webp';

const actions = [
  { id: 'cancel', label: '取消', appearance: 'secondary', closeOnClick: true },
  { id: 'save', label: '保存', closeOnClick: true },
];
const partners = [
  { id: 'P-101', partner: '华东智联科技', region: '华东区', amount: '¥ 1,280,000' },
  { id: 'P-102', partner: '南华云网集成', region: '华南区', amount: '¥ 860,000' },
  { id: 'P-103', partner: '中部数智服务', region: '华中区', amount: '¥ 420,000' },
];
const columns = [
  { key: 'partner', field: 'partner', title: '伙伴名称', fluid: true, sortable: true },
  { key: 'region', field: 'region', title: '区域' },
  { key: 'amount', field: 'amount', title: '年度金额' },
];
const contacts = { name: '林青', department: '渠道合作部', email: 'lin@example.test' };
const contactFields = [
  { key: 'name', label: '联系人' },
  { key: 'department', label: '部门' },
  { key: 'email', label: '电子邮箱' },
];
const tabs = [{ value: 'overview', label: '总览' }, { value: 'agreement', label: '伙伴协议' }];
const breadcrumb = [{ label: '伙伴中心', href: '#home' }, { label: '合作管理' }];
const workflow = [
  { title: '提交申请', status: 'finish' },
  { title: '资料审核', status: 'process' },
  { title: '结果确认', status: 'wait' },
];
const options = [
  { value: 'channel', label: '渠道合作' },
  { value: 'service', label: '服务支持' },
  { value: 'other', label: '其他', disabled: true },
];
// Phase 2 overview fixtures and the renewal-guide scene use fictional data.
const summaryText = '先核对协议材料与负责人，再按办理指引准备评审。';
const smartTag = {
  fragments: [{ text: '2份协议', emphasis: 'data' }, { text: '待核对' }],
};
const smartItems = [
  {
    id: 'one',
    fragments: [{ text: '2份协议', emphasis: 'data' }, { text: '需核对材料' }],
    action: {
      label: '查看协议',
      navigation: { target: 'agreement-renewals', params: { status: '待续签' } },
    },
  },
  {
    id: 'two',
    fragments: [{ text: '负责人', emphasis: 'bold' }, { text: '需确认当前业务责任人' }],
    action: { label: '核对负责人', navigation: { target: 'agreement-renewals', params: { query: '林悦' } } },
  },
  {
    id: 'three',
    fragments: [{ text: '45天内', emphasis: 'data' }, { text: '存在即将到期的协议，请按实际业务记录核对' }],
    action: { label: '查看待续签协议', navigation: { target: 'agreement-renewals', params: { status: '待续签' } } },
  },
  {
    id: 'four',
    fragments: [{ text: '3项', emphasis: 'data' }, { text: '交接信息待完善' }],
    action: { label: '核对交接信息', navigation: { target: 'agreement-renewals', params: { query: '北辰' } } },
  },
];
const intentOptions = [
  { id: 'materials', label: '核对续签材料', query: '需要准备什么材料？' },
  { id: 'owner', label: '查看负责人协议', query: '筛选林悦负责的协议' },
];
const navigationCard = {
  title: '伙伴协议续签作业区',
  description: '查看待续签协议，核对伙伴与负责人。',
  target: { target: 'agreement-renewals', params: { status: '待续签' } },
};
const informationSources = [
  'https://example.test/partner/renewal-guide',
  'https://example.test/partner/agreement-review',
];
export const phase2Agreements = [
  {
    id: 'AGR-2024-0816', name: '云资源服务框架协议', partner: '北辰数字科技有限公司',
    owner: '林悦', endDate: '2026-11-18', amount: '¥ 1,280,000', status: '待续签',
  },
  {
    id: 'AGR-2024-0742', name: '企业协同平台订阅协议', partner: '远山信息技术有限公司',
    owner: '陈宁', endDate: '2026-11-26', amount: '¥ 860,000', status: '待续签',
  },
  {
    id: 'AGR-2023-1198', name: '数据分析服务协议', partner: '澄海软件（北京）有限公司',
    owner: '周岚', endDate: '2026-12-03', amount: '¥ 540,000', status: '待续签',
  },
];
export const agreements = [
  {
    id: 'A-2026-001', name: '年度渠道合作协议', partner: partners[0].partner,
    owner: contacts.name, endDate: '2026-12-31', amount: '¥ 1,280,000', status: '待续签',
  },
  {
    id: 'A-2026-002', name: '服务能力联合拓展协议', partner: partners[1].partner,
    owner: '陈宁', endDate: '2027-01-12', amount: '¥ 860,000', status: '审批中',
  },
];
const composerFixtures = {
  modeOptions: [
    { value: 'general', label: '通用模式' },
    { value: 'agreement', label: '协议模式' },
    { value: 'disabled', label: '暂未开放', disabled: true },
  ],
  welcomeEntries: [
    { id: 'overview-guide', title: '办理指引', description: '了解材料准备与办理步骤', query: '请用分级文本说明伙伴协议续签流程' },
    { id: 'overview-table', title: '查看协议', description: '核对近期到期协议', query: '查询待续签协议' },
    { id: 'overview-disabled', title: '暂未开放', description: '等待开放新的业务入口', disabled: true },
  ],
  suggestionPills: [
    { id: 'materials', label: '材料准备', query: '需要准备什么材料？' },
    { id: 'agreements', label: '查看待续签协议', query: '查询待续签协议' },
    { id: 'review', label: '了解审核流程', query: '如何核对办理进度？' },
  ],
};
export const chatReplyParts = [
  { type: 'text', text: '### 伙伴协议续签指引\n\n建议先确认**续签范围**与双方负责人，再准备评审材料。' },
  { type: 'ai-summary', text: summaryText },
  { type: 'business-navigation', ...navigationCard },
  { type: 'intent-clarification', options: intentOptions },
  { type: 'information-sources', links: informationSources },
];
const chatQuery = '请用分级文本说明伙伴协议续签流程';
export function chatState(state = 'completed', query = chatQuery, sequence = 0) {
  const processing = state === 'streaming';
  const aborted = state === 'aborted';
  return {
    processing, aborted, error: '',
    messages: state === 'welcome' ? [] : [
      { id: 'studio-user-' + sequence, role: 'user', content: query, state: { completion: 'completed' } },
      {
        id: 'studio-answer-' + sequence, role: 'assistant',
        content: state === 'error' ? '' : state === 'completed' ? chatReplyParts : chatReplyParts.slice(0, 2),
        loading: processing,
        replyError: state === 'error' ? '续签资料暂时无法读取，请重试。' : undefined,
        state: { completion: processing ? undefined : state },
      },
    ],
  };
}
const chatMessages = chatState().messages;
const conversationView = { draft: '', aiEnabled: false, mode: '', scrollTop: 0, followBottom: true };
const conversationRequest = { aiEnabled: false, mode: '' };
const quickLinks = [
  { label: '赋能日历', href: '#calendar' },
  { label: '课程学习', href: '#courses' },
  { label: '认证体系', href: '#certification' },
  { label: '解决方案', href: '#solutions' },
  { label: '服务支持', href: '#support' },
  { label: '伙伴活动', href: '#events' },
];
const footerColumns = [
  { title: '伙伴合作', links: quickLinks.slice(0, 3) },
  { title: '了解华为', links: quickLinks.slice(3) },
];
const portalTabs = [
  { value: 'home', label: '首页' },
  { value: 'capability', label: '能力发展' },
  { value: 'resources', label: '资源中心' },
];

// Each fixture uses the locked components' public prop names. Slots and host
// callbacks live in specimens.js so the same data drives the inspector and deep links.
export const fixtureProps = {
  'wb-alert': { modelValue: true, message: '付款方式将在本月底失效。', showClose: true },
  'wb-avatar': { text: '林青' },
  'wb-badge': { variant: 'number', value: 8 },
  'wb-breadcrumb': { items: breadcrumb },
  'wb-button': { appearance: 'primary', ariaLabel: '创建申请' },
  'wb-button-radio-group': { items: options, modelValue: 'channel' },
  'wb-carousel': {
    ariaLabel: '工作台公告',
    items: [
      { key: 'service', title: '服务公告', text: '本周服务时间调整。' },
      { key: 'update', title: '产品更新', text: '工作台新增筛选能力。' },
    ],
  },
  'wb-cascader': {
    options: [{ value: 'china', label: '中国', children: [{ value: 'east', label: '华东区' }, { value: 'south', label: '华南区' }] }],
    placeholder: '选择省区',
  },
  'wb-certification-details': {
    details: { type: '渠道伙伴认证', region: '华东区', start: '2026-01-01', end: '2026-12-31', review: '已通过' },
  },
  'wb-chart': {
    categories: ['第一季度', '第二季度', '第三季度', '第四季度'],
    series: [{ name: '实际收入', data: [48, 65, 71, 88] }],
    unit: '万元',
    value: 72,
    segments: [{ name: '已完成', value: 72 }, { name: '待完成', value: 28 }],
    indicators: [{ name: '销售', max: 100 }, { name: '服务', max: 100 }, { name: '认证', max: 100 }],
  },
  'wb-checkbox': { label: '订阅协议到期提醒' },
  'wb-collapse': { expanded: true },
  'wb-company-profile-shell': {
    primaryItems: tabs, secondaryItems: options, navigation: { tabs },
    breadcrumbs: breadcrumb, identity: { name: partners[0].partner },
  },
  'wb-content-section': { title: '伙伴基本信息' },
  'wb-draft-list-filter': { fieldCount: 2 },
  'wb-drawer': { modelValue: true, title: '编辑服务通知', actions },
  'wb-dropdown': {
    items: [
      { id: 'compact', type: 'radio', group: 'density', value: 'compact', label: '紧凑显示' },
      { id: 'comfortable', type: 'radio', group: 'density', value: 'comfortable', label: '舒适显示' },
      { id: 'refresh', type: 'action', label: '刷新列表' },
    ],
    radioValues: { density: 'comfortable' },
  },
  'wb-empty-state': { title: '暂无待处理协议', description: '新的协议申请将显示在此处。', primaryText: '创建申请' },
  'wb-event-calendar': {
    initialDate: '2026-12-07',
    events: [
      { id: 'event-1', date: '2026-12-07', title: '伙伴年度计划说明会', type: '赋能', time: '14:00', place: '线上' },
      { id: 'event-2', date: '2026-12-11', title: '解决方案实训', type: '培训', time: '10:00', place: '杭州' },
    ],
  },
  'wb-expand-card': { title: '年度合作信息', expanded: true },
  'wb-feedback-dialog': {
    modelValue: false, type: 'success', title: '导入完成', message: '已导入 12 条伙伴联系人。',
    primaryAction: { id: 'view', label: '查看报告' },
    secondaryAction: { id: 'cancel', label: '关闭' },
  },
  'wb-filter-chips': { items: [{ value: 'all', label: '全部' }, ...options], modelValue: 'all' },
  'wb-floating-button': {
    variant: 'group', expanded: true, ratings: {},
    items: [
      { id: 'help', label: '帮助', icon: 'help', popoverType: 'info', title: '需要帮助？', description: '查看伙伴服务指南。' },
      { id: 'rating', label: '评价', icon: 'rating', popoverType: 'rating', title: '评价本次服务' },
    ],
  },
  'wb-followup-rows': { rows: [{ id: 't1', name: '确认续签材料', member: ['lin'] }], members: [{ value: 'lin', label: contacts.name }] },
  'wb-footer': { copyright: '© 华为技术有限公司 2026', links: [{ label: '隐私政策', href: '#privacy' }, { label: '联系我们', href: '#contact' }] },
  'wb-form': { title: '联系人信息', model: contacts },
  'wb-info-list': { items: [{ title: '伙伴服务时间调整', date: '2026-12-07', href: '#notice' }, { title: '更新渠道政策', date: '2026-12-01', href: '#policy' }] },
  'wb-information-card': { title: '伙伴服务', description: '查看当前合作信息与待处理事项。' },
  'wb-input': { placeholder: '请输入联系人姓名', ariaLabel: '联系人姓名', modelValue: '' },
  'wb-link': { href: '#agreements' },
  'wb-loading': { label: '正在加载伙伴信息' },
  'wb-management-form-modal': { title: '编辑伙伴资料', modelValue: false },
  'wb-media-card': { title: '解决方案实训', description: '与解决方案架构师共同完成行业方案实训。', mediaKind: 'image', mediaLabel: '解决方案课程' },
  'wb-message': { modelValue: true, type: 'success', message: '伙伴资料已更新', showClose: true, autoClose: 0 },
  'wb-metric-card': { title: '年度合作金额', items: [{ id: 'total', label: '已签约', value: '1,280,000', unit: '元' }, { id: 'pending', label: '待审核', value: '860,000', unit: '元' }] },
  'wb-modal': { modelValue: true, title: '编辑联系人', actions },
  'wb-more-action': { label: '查看全部协议' },
  'wb-nested-confirmation': { parentOpen: false, parentTitle: '编辑续签申请', childOpen: false, childTitle: '确认提交' },
  'wb-notification': { items: [{ id: 'notice-1', message: '伙伴资料已更新', type: 'success', linkLabel: '查看结果', linkHref: '#result' }], duration: 0 },
  'wb-number-count': { modelValue: 3 },
  'wb-pagination': { total: 128, modelValue: 1, pageSize: 10 },
  'wb-pedestal-icon': { name: 'pedestal/circle/high/add-switch/48', label: '新增切换' },
  'wb-policy-links': { items: [{ label: '伙伴认证政策', href: '#certification' }, { label: '渠道合作政策', href: '#channel' }] },
  'wb-popconfirm': { title: '确认撤回申请？', message: '撤回后可以重新编辑并提交。' },
  'wb-popover': { title: '服务时间' },
  'wb-quick-app-card': { title: '常用应用', items: options.map(({ value, label }) => ({ id: value, label, href: '#' + value })) },
  'wb-radio': { name: 'approval', value: 'approved', label: '同意提交', modelValue: 'approved' },
  'wb-rating': { modelValue: 3 },
  'wb-readonly-fields': { title: '联系人信息', fields: contactFields, model: contacts },
  'wb-record-card': { title: agreements[0].name, status: '待续签', tags: [{ label: '渠道合作' }] },
  'wb-record-workspace': { selectableCount: 2 },
  'wb-scrollbar': { label: '协议列表' },
  'wb-sectioned-editor': { sections: [{ id: 'basic', title: '基本信息' }, { id: 'contact', title: '联系方式' }] },
  'wb-select': { options, label: '合作类型', modelValue: ['channel'] },
  'wb-side-navigation': { activeItem: 'overview', expandedItems: ['workspace'], items: [{ id: 'workspace', label: '工作空间', children: [{ id: 'overview', label: '总览' }, { id: 'agreement', label: '协议管理' }] }] },
  'wb-slider': { modelValue: 42 },
  'wb-static-fields': { label: '联系资料', fields: contactFields, model: contacts },
  'wb-steps': { items: workflow, modelValue: 1, current: 1, readonly: false },
  'wb-switch': { label: '接收业务通知' },
  'wb-table': { columns, rows: partners, rowKey: 'id', caption: '伙伴年度合作', resizable: true },
  'wb-table-actions-selection': { columns, rows: partners, rowKey: 'id', caption: '伙伴年度合作', selectedIds: [] },
  'wb-tabs': { items: tabs, modelValue: 'overview' },
  'wb-tabs-header': { items: tabs, modelValue: 'overview' },
  'wb-tag': { label: '合作中' },
  'wb-timeline': { items: [{ id: 'created', time: '09:00', title: '申请已创建', description: '等待审核' }, { id: 'paid', time: '09:12', title: '审核已通过', description: '已通知申请人' }] },
  'wb-tooltip': { content: '可在续签截止前更新负责人' },
  'wb-top-nav': { tabs, activeTab: 'overview', alignment: 'edges', showSiteSwitcher: false },
  'wb-transaction-stage-progress': { items: workflow, modelValue: 1, current: 1, readonly: true },
  'wb-transfer': { modelValue: ['lin'], items: [{ key: 'lin', label: '林晓' }, { key: 'chen', label: '陈宁' }, { key: 'zhou', label: '周敏' }], searchable: true },
  'wb-tree': { title: '组织架构', modelValue: 'design', expandedKeys: ['company'], items: [{ key: 'company', label: '公司', children: [{ key: 'design', label: '设计部' }, { key: 'product', label: '产品部' }] }] },

  'ai-summary-card': { text: summaryText },
  'workspace-smart-tag': { fragments: smartTag.fragments, autoFollowHighlight: true },
  'workspace-smart-card': { title: '智慧跟进建议', items: smartItems, tag: smartTag, variant: 'outlined' },
  'workspace-smart-tabs': {
    items: [{ value: 'overview', label: '续签概览', smart: true }, { value: 'records', label: '协议数据' }],
    modelValue: 'overview', ariaLabel: '协议续签工作区',
  },
  'business-navigation-card': navigationCard,
  'intent-clarification': { options: intentOptions, disabled: false },
  'agreement-table': { agreements: phase2Agreements },
  'business-table': {
    columns: [{ key: 'name', title: '协议名称' }, { key: 'amount', title: '协议金额' }, { key: 'status', title: '状态' }],
    rows: phase2Agreements, label: '伙伴协议续签预算', rowKey: 'id', fit: true, ellipsis: true,
  },
  'conversation-history-panel': {
    open: false, busy: false, error: '', readFailed: false, blocked: false, selected: 'c1',
    records: [
      {
        id: 'c1', title: '本月待续签的伙伴协议', updatedAt: Date.UTC(2026, 11, 7), pinned: true,
        messages: chatMessages, view: conversationView, lastQuery: chatMessages[0].content, error: '', requestContext: conversationRequest,
      },
      {
        id: 'c2', title: '核对北辰伙伴续签材料', updatedAt: Date.UTC(2026, 11, 5), pinned: false,
        messages: [], view: { ...conversationView, draft: '核对北辰伙伴续签材料' },
        lastQuery: '', error: '', requestContext: conversationRequest,
      },
    ],
  },
  'chat-panel': {
    ...chatState(), ...composerFixtures, windowMode: 'sidebar', closable: true,
    conversationId: 'studio-renewals',
    conversationView: { ...conversationView, followBottom: false },
  },
  'message-action-button': { label: '查看续签材料' },
  'information-sources': { links: informationSources },
  'ai-notice': { type: 'neutral', message: '已切换到伙伴协议助手', description: '可查询协议进度并查看待续签清单。' },
  'ai-toast': { modelValue: true, type: 'success', message: '已复制协议摘要', duration: 3000 },
  'ai-alert': { type: 'error', message: '续签资料读取失败', description: '请检查资料或稍后重试。' },
  'agreement-assistant-panel': { ...composerFixtures, autoStart: false, windowMode: 'sidebar' },
  'assistant-host-layout': { open: true, windowMode: 'sidebar', sidebarBehavior: 'push', flow: false },
  'business-overlay-host': { layer: 1000 },
  'ui-dialog': { modelValue: false, title: '确认更新续签负责人', titleId: 'studio-dialog-title', scope: 'global', theme: 'workbench', drawer: false },
  'ai-icon': { name: 'smart.mark' },

  'portal-text-action': { href: '#details' },
  'portal-search-field': { modelValue: '', placeholder: '搜索资料或工具' },
  'portal-floor-tabs': { modelValue: 'sales', items: [{ value: 'sales', label: '售前工具' }, { value: 'service', label: '售后工具' }] },
  'portal-tier-cards': { items: [
    { id: 'silver', title: '银牌经销商', tone: 'blue', summary: '面向成长中的合作伙伴', sections: [{ title: '能力要求', items: ['完成基础课程'] }] },
    { id: 'gold', title: '金牌经销商', tone: 'amber', summary: '面向成熟的合作伙伴', sections: [{ title: '能力要求', items: ['通过专业认证'] }] },
  ] },
  'portal-hero': {
    title: '华为伙伴能力发展与赋能中心',
    subtitle: '按角色探索成长路径，获取认证课程、技术实训与联合方案支持。',
    actionLabel: '探索岗位学习',
    actionHref: '#role-learning',
  },
  'portal-page-banner': { title: '伙伴资源中心', subtitle: '查找面向行业场景的产品资料与解决方案。', breadcrumb, image: portalBanner },
  'portal-sub-banner': { title: '解决方案架构师', subtitle: '从入门到进阶，掌握方案设计和项目实践。', breadcrumb, image: portalBanner },
  'portal-quick-links': { items: quickLinks, ariaLabel: '伙伴赋能快捷入口' },
  'portal-floor': {
    title: '角色化学习路径', modelValue: 'sales', moreLabel: '查看全部', moreHref: '#courses',
    tabs: [{ value: 'sales', label: '销售经理' }, { value: 'tech', label: '解决方案架构师' }],
  },
  'portal-spotlight': { title: 'AI 解决方案实训营', description: '与行业导师共同完成从需求分析到方案交付的全流程实训。', image: portalCourse, href: '#course', linkLabel: '了解课程', meta: [{ text: '线上实训' }, { text: '3 小时' }] },
  'portal-media-row': { title: '行业解决方案伙伴公开课', href: '#course', image: portalCourse, meta: [{ text: '线上课程' }, { text: '2026-12-17' }], status: { label: '报名中', status: 'info' } },
  'portal-meta-list': { items: [{ icon: '时间_14px', text: '2026-12-17 14:00' }, { text: '线上直播' }, { text: '面向认证伙伴' }] },
  'portal-flow-row': { nodes: [{ label: '提交入驻申请', icon: '文件/尺寸=16' }, { label: '完成资质审核', icon: '图层/尺寸=16', tag: '2–3 个工作日' }, { label: '开启伙伴合作', icon: '完成/尺寸=14' }] },
  'portal-date-strip': { days: ['一','二','三','四','五','六','日'].map((weekday, i) => ({ value: String(7 + i), date: String(7 + i), weekday: '周' + weekday, count: i % 3 })), modelValue: '9' },
  'portal-filter-panel': { modelValue: { category: 'all', format: 'all' }, rows: [{ key: 'category', label: '课程类型', options: [{ value: 'all', label: '全部' }, ...options] }, { key: 'format', label: '学习方式', options: [{ value: 'all', label: '全部' }, { value: 'online', label: '线上' }, { value: 'offline', label: '线下' }] }] },
  'portal-search-banner': { title: '查询学习与认证资源', placeholder: '输入课程、认证或关键词', keywords: ['岗位学习', '伙伴认证', 'AI 实训'], image: portalBanner },
  'portal-link-sections': { sections: [{ title: '技术资源', items: ['产品资料', '解决方案', '兼容性查询'] }, { title: '伙伴工具', items: ['报价配置', '伙伴计划', '服务支持'] }] },
  'portal-site-layout': { tabs: portalTabs, activeTab: 'capability', footerColumns, workbenchHref: '#workbench' },
  'portal-site-footer': { columns: footerColumns },
};

const choice = (id, label, props) => ({ id, label, props });
export const curatedStates = {
  'wb-collapse': [
    choice('default', '默认展开', { expanded: true }),
    choice('closed', '默认收起', { expanded: false }),
  ],
  'wb-button': [
    choice('primary', '主要按钮', { appearance: 'primary' }),
    choice('secondary', '次要按钮', { appearance: 'secondary' }),
    choice('text', '文字按钮', { appearance: 'text' }),
    choice('disabled', '禁用', { disabled: true }),
  ],
  'wb-drawer': [
    choice('default', '默认打开', { modelValue: true }),
    choice('placement-right', '右侧抽屉', { modelValue: true, placement: 'right' }),
    choice('placement-bottom', '底部抽屉', { modelValue: true, placement: 'bottom' }),
    choice('non-modal', '非模态', { modelValue: true, modal: false }),
    choice('closed', '等待打开', { modelValue: false }),
  ],
  'wb-modal': [
    choice('default', '默认打开', { modelValue: true }),
    choice('size-s', '小尺寸', { modelValue: true, size: 's' }),
    choice('size-l', '大尺寸', { modelValue: true, size: 'l' }),
    choice('readonly', '只读详情', { modelValue: true, readonly: true, title: '联系人详情' }),
    choice('closed', '等待打开', { modelValue: false }),
  ],
  'ui-dialog': [
    choice('default', '确认对话框', {}),
    choice('drawer', '抽屉打开', { modelValue: true, drawer: true }),
    choice('region', '作业区对话框', { modelValue: true, scope: 'region' }),
  ],
  'ai-summary-card': [
    choice('default', '续签风险摘要', {}),
    choice('incentive', '激励申报摘要', { text: '华东区有 12 笔渠道激励已提交，其中 2 笔缺少附件，需要在本周五前补齐。' }),
    choice('revenue', '经营数据摘要', { text: '本季度渠道签约额达到 1,280 万元，服务续费率较上季度提升 8 个百分点。' }),
  ],
  'workspace-smart-card': [
    choice('default', '协议到期提醒', {}),
    choice('embedded', '工作区内嵌', { variant: 'embedded' }),
  ],
  'intent-clarification': [
    choice('default', '协议续签方向', {}),
    choice('certification', '伙伴认证方向', { options: [{ id: 'path', label: '查询认证与续证要求' }, { id: 'courses', label: '推荐解决方案课程' }] }),
    choice('disabled', '等待处理', { disabled: true }),
  ],
  'business-navigation-card': [
    choice('default', '续签协议工作台', {}),
    choice('review', '渠道激励审核', { title: '前往渠道激励审核', description: '查看待补材料并分配复核任务。', target: { target: 'incentive-review' } }),
  ],
  'business-table': [
    choice('default', '协议经营数据', {}),
    choice('narrow', '窄屏内容截断', { minWidth: 560, ellipsis: true, fit: false }),
    choice('empty', '暂无协议数据', { rows: [] }),
  ],
  'chat-panel': [
    choice('default', '对话回复', {}),
    choice('welcome', '欢迎页', chatState('welcome')),
    choice('streaming', '生成中', chatState('streaming')),
    choice('aborted', '已中断', chatState('aborted')),
    choice('error', '异常重试', chatState('error')),
  ],
  'agreement-assistant-panel': [
    choice('default', '欢迎页', {}),
    choice('conversation', '对话回复', { autoStart: true }),
  ],
  'assistant-host-layout': [
    choice('default', '侧栏推挤', {}),
    choice('overlay', '侧栏覆盖', { sidebarBehavior: 'overlay' }),
    choice('floating', '悬浮窗', { windowMode: 'floating' }),
    choice('closed', '收起助手', { open: false }),
  ],
  'portal-hero': [
    choice('default', '能力发展首页', {}),
    choice('certification', '伙伴认证首页', { title: '华为伙伴认证', subtitle: '查看认证路径、考试安排和续证要求。', actionLabel: '查看认证体系', actionHref: '#certification' }),
  ],
  'portal-quick-links': [
    choice('default', '能力发展入口', {}),
    choice('service', '服务支持入口', { items: [{ label: '提交服务工单', href: '#ticket' }, { label: '查询服务进度', href: '#status' }, { label: '技术知识库', href: '#knowledge' }] }),
  ],
};
