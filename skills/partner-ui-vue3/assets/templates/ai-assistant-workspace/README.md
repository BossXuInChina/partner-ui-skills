> 本模板专用于**协议业务（`AgreementAssistantPanel`）**。非协议分栏 AI 工作台请使用 `ai-workspace-chat`。

# 协议 AI 工作台

通过 `AssistantWorkspaceApi` 注入协议清单、洞察、续签和助手适配器。默认由 `WorkbenchHostShell` 提供导航、滚动视口和页脚。已有工作台可传 `shell="host"`，并在外部宿主提供流式助手的视口高度和页脚留量。只有显式注入存储并启用 `persistHistory` 才读写会话历史。
