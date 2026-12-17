---
name: partner-ui-vue3-octoagent
description: 公司内部 OctoAgent 专版：用PWP伙伴工作台正式消费包（@workbench/ui-vue3@0.6.0、huawei-partner-ai-ui@0.4.0、huawei-partner-portal-ui@0.4.0）编写标准 Vue 3 + TypeScript SFC 源码，并免触发词默认编译为带源码锚点的离线单 HTML，直接通过 <artifact type="text/link"> 在 OctoAgent 侧边栏打开渲染；支持点选回改 .vue 源码及一键导出完整 Vite 研发工程。
---

# PWP伙伴工作台 Vue 3（OctoAgent 侧边栏直开专版）

## 只用公共 UI

先用公共组件，再组合。仍有缺口就用同库 EmptyState 等占位，标 data-pui-gap="缺少的能力"，报部分完成，等用户提出新增。禁止自绘控件、卡片、图标或助手。原生标签限布局、正文与数据。邮箱用 Input，日期用 DatePicker，搜索仅检索。

## 从需求到源码

`node scripts/new_feature.mjs my-flow --template <id> --out ./feature`。报名、审批、助手建单分别加 --flow booking、approval、assistant。可信首屏跑 `node scripts/deliver_feature.mjs --checkpoint --feature ./feature`。按终态完成 API、页面和测试。

| 场景 | 模板与组合 |
|---|---|
| 官网 | `portal-role-learning`，PortalSiteLayout 多页按模板用 href，逐项点击验内容。见[楼层](references/portal/samples.md)和[组件](references/portal.md)。筛选用 PortalFilterChips / PortalFilterPanel，禁按钮筛选。主视觉 PortalHero，图文 PortalMediaCard / PortalInformationCard |
| 多角色工作台 | `workbench-multipage --story --users "姓名1,姓名2"`。用 WorkbenchPageShell，可加 `--persist` 或 `--history`。模拟身份、说明、路线、重置只放[故事面板](references/recipes/workbench-story-control.md) |
| AI 工作台 | `ai-workspace-chat`，AssistantHostLayout + ChatPanel。businessSnapshot 固定范围，任务可接 mocks/tasks.ts |
| 其他 | `node scripts/templates.mjs --query "<需求>"` |

多卡用 WorkbenchCardGrid，指标用单个 WorkbenchMetricCard 的 row 和 items。禁调试网格、营销 Hero、装饰侧条和套卡。WorkbenchDrawer 常驻，用 modelValue 开关，#footer 放操作，报错保留输入。历史按阶段存快照。

## 交付工程或 Demo 包

按[配方](references/recipes/engineering-handoff.md)填 criteria.json、steps.json。可信源码运行：

```sh
node scripts/deliver_feature.mjs --feature ./feature --out ./handoff
```

中断加 --resume，改源换目录。打包整个 handoff，保留 project/src/feature、锁文件、HTML 与证据。禁止删测、改报告。仅 HANDOFF: pass 可报工程与所测交互通过，视觉另审。

## OctoAgent 侧边栏

默认零安装生成单 HTML，`node scripts/preview_sfc.mjs --dir ./feature --out ./preview --single --check --types --verify`。已生成交付目录则直接使用其中的 preview。核对 VERIFY 后输出 `<artifact type="text/link">实际HTML绝对路径</artifact>`，附源码路径和本地 Mock 说明。保留 data-vue-source、data-vue-component 锚点，点选回改对应 Vue 行并在原预览路径重建，刷新链接。未验收 starter 用 `node scripts/export_project.mjs --feature ./feature --out ./starter`。浏览三库 Studio 输出 `<artifact type="text/link"><Skill绝对路径>/assets/studio/studio-standalone.html</artifact>`。

## 查组件与边界

- `node scripts/assets.mjs search --query 表格` 定位，`node scripts/assets.mjs show --ids wb-table,wb-drawer --view sig` 查签名，quick 查用法，full 查完整契约。限[锁定](source.lock.json)导出与 Token。图标用 `node scripts/find_icon.mjs 告警 --family status --limit 5`，保留原 SVG。
- ChatPanel 正常回复和主动停止不传错误。仅失败当条设 replyError，禁止常驻报错示例。用 progress 事件展示可公开的处理步骤，不编造推理。验证连续成功、停止、失败与重试。
- 禁止覆盖 .wb-*、.tr-*、.partner-ai 内部样式。独立 AI 卡片挂 .partner-ai-card-theme。每区至多一个 primary（含默认），独立「取消」用 WorkbenchButton appearance="secondary" 默认实线描边，禁用 text。WorkbenchTabs.size 用 small 或 large，区分筛选草稿和已应用值，不将模拟结果称为服务端成功。
- 画布 generation-brief.json（design-handoff/1）只做 use-existing-components。after-component-verification 先核 preconditions，跳过 excludedParts 和 exclusions。
- 按需查[整页组合](references/recipes/workbench-list-drawer-ai.md)、[GenUI](references/recipes/ai-genui-streaming.md)、[机器目录](references/genui-catalog.json)、[组件清单](references/delivery.md)。核对 [Skill 版本](skill.json)、delivery.json 和 DELIVERY.md，customComponents 只记录业务组合。
