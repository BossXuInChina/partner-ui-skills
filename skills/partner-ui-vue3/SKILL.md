---
name: partner-ui-vue3
description: 用伙伴工作台正式消费包（@workbench/ui-vue3@0.6.0、huawei-partner-ai-ui@0.4.0、huawei-partner-portal-ui@0.4.0）将 PRD、需求画布交接、设计稿或已有业务页面实现为标准 Vue 3 + TypeScript SFC 源码项目与功能模块。标准版默认启动本地开发/预览服务器实时预览（已有 Vite 工程走宿主 dev server，独立目录使用随包零安装本地服务 serve_sfc.mjs）；需外发分享时也可按需导出单 HTML。
---

# 伙伴工作台 Vue 3（标准版 · 默认本地服务器）

涉及官网楼层时，先查[楼层样板](references/portal/samples.md)和[复用规则](references/portal.md)。在 Studio 的「官网 → 资产 → 楼层样板」中操作实例，或用 `node scripts/assets.mjs search --kind recipe --query 楼层样板 --limit 20` 检索。样板提供可复制的 Vue 源码，仅从包中导入实际公开的组件。

多页原型和单页业务统一使用 Vue 3 + TypeScript SFC。组件来源见 [source.lock.json](source.lock.json)，Skill 版本见 [skill.json](skill.json)。

使用 `new_feature.mjs` 创建的功能目录，预览和导出会自动同步 [组件清单](references/delivery.md)。交接时查看 `delivery.json` 和 `DELIVERY.md`，在 `customComponents` 补充业务用途。导出工程仍使用 `src/feature/`。

## 默认预览与执行路线

| 场景 | 默认执行路线 |
| --- | --- |
| **A. 新建页面 / 多页原型 / 独立 Demo** | 选模板 `node scripts/templates.mjs --query "<需求>"` → `node scripts/new_feature.mjs <name> --template <id> --out <目录>` → 按业务改写 `.vue`/`.ts` → 运行 `node scripts/check_vue.mjs <目录> --types` → **默认启动零安装本地服务** `node scripts/serve_sfc.mjs --dir <目录>` 输出 `PREVIEW_URL` 实时预览与热刷新。 |
| **B. 现有前端仓库内开发/修改** | 先读宿主仓库规则、依赖、TS/Lint/路由/HTTP/测试约定，直接按宿主规范改写 `.vue` 源码，并启动宿主本地开发服务器（如 `pnpm dev`）验证。 |
| **C. 需求画布交接 `generation-brief.json`** | 走 A 或 B，以 `generation-brief.json`（`design-handoff/1`）为已确认范围：仅实现 `use-existing-components` 区块；`after-component-verification` 先按 `preconditions` 核对；`excludedParts` / `exclusions` 不绘制。 |
| **D. 浏览三库消费级组件预览（Studio）** | 运行 `node scripts/serve_studio.mjs` 启动本地优化版消费级三栏 Studio。 |
| **E. 按需导出可转发单 HTML / 独立工程** | 分享单 HTML 执行 `node scripts/preview_sfc.mjs --dir <目录> --out <预览目录> --single --check --types --verify`；交付独立 Vite 工程执行 `node scripts/export_project.mjs --feature <目录> --out <工程目录>`。 |

## 按任务查询组件

已知 ID 或导出名可直接 `show`，跨包同名时指定 `--package <包名>`。未知时用 `node scripts/assets.mjs search --query "表格" --limit 5` 定位。只查涉及的组件，直接选需要的视图。

| 任务 | 命令 |
| --- | --- |
| 核对 Props、事件和插槽名称 | `node scripts/assets.mjs show --ids wb-table,wb-drawer --view sig` |
| 查用法、字段或缺少签名的资产 | `node scripts/assets.mjs show --id wb-table --view quick` |
| 核对完整类型、默认值、变体和示例 | `node scripts/assets.mjs show --id wb-table --view full`（省略 `--view` 同效） |

整页组合按需查阅 [列表、抽屉与 AI 侧栏](references/recipes/workbench-list-drawer-ai.md)、[GenUI 流式卡片](references/recipes/ai-genui-streaming.md)及[机器目录](references/genui-catalog.json)、[Portal 楼层](references/recipes/portal-channel-page.md)及[完整目录](references/portal/index.md)、[多页故事线](references/recipes/multipage-storyline.md)。
图标用 `node scripts/find_icon.mjs 告警 --family status --limit 5` 查找，保持包内 SVG 路径和描边，禁止手绘替代。

## 资产与工程红线

1. **严格复用公开导出**：只使用随包锁定的公开组件、子路径（`huawei-partner-ai-ui/parts`、`huawei-partner-ai-ui/genui`）和设计 Token；确实缺失的能力才自建，外层标 `pui-custom` 与 `data-pui-name` 并说明原因。
2. **不覆盖组件内部样式**：禁止覆写 `.wb-*`、`.tr-*`、`.partner-ai *` 的内部颜色、字号、圆角、padding 或阴影；脱离 `ChatPanel` 独立渲染 AI 卡片时外层挂载 `.partner-ai-card-theme`（`GENUI_CARD_THEME_CLASS`）。
3. **按钮与交互规范**：同一操作组最多 1 个主要填充按钮；`WorkbenchTabs.size` 仅支持 `small | large`（默认 `small`）；筛选器区分草稿与已应用状态；抽屉/弹窗提交失败保留用户草稿；演示状态不得宣称为服务端已完成。
4. **AI 侧栏协同**：`AssistantHostLayout` 让业务主区、页头与页脚随侧栏收放同步响应；收起 AI 侧栏用 `v-show` 保留对话与进行中的流式请求；非协议业务优先选 `ai-workspace-chat`，并通过 `businessSnapshot` 静默传递业务上下文。
5. **模块组织**：按真实页面职责与跨页复用自然组织 `.vue` / `.ts` 文件，不按固定行数阈值机械拆分。
