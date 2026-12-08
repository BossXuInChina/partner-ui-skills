# 非协议分栏 AI 工作台

左侧展示经营洞察、状态筛选和可选中的经营事项。右侧使用通用 `ChatPanel` 支持侧栏、悬浮与全屏。协议续签和协议操作使用 `ai-assistant-workspace`。

- 默认启用独立工作台壳。已有宿主用 `createFeatureRoutes(api, { shell: 'host' })` 或给 Page 传 `shell="host"`。外部工作台壳应提供滚动、导航、页脚，并向 `AssistantHostLayout flow` 继承传入 `--partner-host-content-height`、`--partner-host-flow-window-height` 和 `--partner-host-flow-trailing-space`。
- `WorkbenchHostShell` 的插槽后代可通过 `inject('partner-ui-workbench-host')` 调用可选的 `scrollToTop()`。
- `api.ts` 声明加载、流式问答、导航和标记已跟进的假定接口。宿主负责鉴权、权限、响应校验和幂等实现。
- `ChatRequest.businessSnapshot` 携带发送时的筛选与所选记录。行内提问只携带该行，未选择记录时携带当前列表。显式重试复用原始快照及幂等键。对话和历史仅保存消息内容与输入设置。
- 历史记录需要显式提供 `historyNamespace`、`storage` 和 `persistHistory: true`。命名空间按宿主用户及租户隔离。
- `mocks/index.ts` 提供离线预览和单测适配器。修改 `BusinessInsightRenderer.vue` 和 `types.ts` 可接入自身的业务回复结构。
