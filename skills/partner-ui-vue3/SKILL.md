---
name: partner-ui-vue3
description: 用伙伴工作台正式消费包（@workbench/ui-vue3@0.6.0、huawei-partner-ai-ui@0.4.0、huawei-partner-portal-ui@0.3.0）将 PRD、需求画布交接、设计稿或已有业务页面实现为标准 Vue 3 + TypeScript SFC 源码项目与功能模块。标准版默认启动本地开发/预览服务器实时预览（已有 Vite 工程走宿主 dev server，独立目录使用随包零安装本地服务 serve_sfc.mjs）；需外发分享时也可按需导出单 HTML。
---

# 伙伴工作台 Vue 3（标准版 · 默认本地服务器）

本 Skill 是伙伴工作台、AI UI（含二期 GenUI）与官网 Portal 的**唯一页面生产入口**（旧版 JS 原型 `partner-ui-pages` 已冻结归档，多页原型与单页业务统一以 Vue 3 + TypeScript SFC 为唯一源码真值）。

锁定正式消费包见 [source.lock.json](source.lock.json)（`@workbench/ui-vue3@0.6.0`、`huawei-partner-ai-ui@0.4.0`、`huawei-partner-portal-ui@0.3.0`），Skill 版本见 [skill.json](skill.json)。

## 默认预览与执行路线

| 场景 | 默认执行路线 |
| --- | --- |
| **A. 新建页面 / 多页原型 / 独立 Demo** | 选模板 `node scripts/templates.mjs --query "<需求>"` → `node scripts/new_feature.mjs <name> --template <id> --out <目录>` → 按业务改写 `.vue`/`.ts` → 运行 `node scripts/check_vue.mjs <目录> --types` → **默认启动零安装本地服务** `node scripts/serve_sfc.mjs --dir <目录>` 输出 `PREVIEW_URL` 实时预览与热刷新。 |
| **B. 现有前端仓库内开发/修改** | 先读宿主仓库规则、依赖、TS/Lint/路由/HTTP/测试约定，直接按宿主规范改写 `.vue` 源码，并启动宿主本地开发服务器（如 `pnpm dev`）验证。 |
| **C. 需求画布交接 `generation-brief.json`** | 走 A 或 B，以 `generation-brief.json`（`design-handoff/1`）为已确认范围：仅实现 `use-existing-components` 区块；`after-component-verification` 先按 `preconditions` 核对；`excludedParts` / `exclusions` 不绘制。 |
| **D. 浏览三库消费级组件预览（Studio）** | 运行 `node scripts/serve_studio.mjs` 启动本地优化版消费级三栏 Studio（含 Card/Drawer/Modal 边界框、右上角整页预览、视口切换与实时属性调参）。 |
| **E. 按需导出可转发单 HTML / 独立工程** | 仅当用户明确要求“打个单 HTML 发给别人看”时，执行 `node scripts/preview_sfc.mjs --dir <目录> --out <预览目录> --single --check --types --verify`；交付独立 Vite 工程执行 `node scripts/export_project.mjs --feature <目录> --out <工程目录>`。 |

## 256KB+ 大上下文组件查询与整页配方

面向 256KB+ 大上下文，默认直接供给**完整组件契约**与**整页配方**，不因过时的小窗口约束截断 API 或机械切碎源码：

1. **先定位再一次性拉全量契约**：
   ```sh
   node scripts/assets.mjs search --query "表格 抽屉" --limit 10
   node scripts/assets.mjs show --ids wb-table,wb-drawer,wb-modal,wb-draft-list-filter,chat-panel
   ```
   - `show --id <id>` 与 `show --ids a,b,c` 默认输出 `--view full`（完整 Props/类型/必填项/默认值/Events/Slots/动态插槽/可移植示例/边界），避免盲猜字段结构。
   - 仅需极简速查时可显式加 `--view quick` 或 `--view sig`。
2. **优先参考整页配方（`references/recipes/`）**：
   - [工作台列表 + 详情抽屉 + AI 侧栏](references/recipes/workbench-list-drawer-ai.md)
   - [AI UI 二期与 GenUI 流式卡片（Mode 1 / Mode 2）](references/recipes/ai-genui-streaming.md)（配套机器目录：[genui-catalog.json](references/genui-catalog.json)）
   - [官网 Portal 楼层与岗位学习页](references/recipes/portal-channel-page.md)（完整目录：[portal/index.md](references/portal/index.md)）
   - [多页联动原型与故事线](references/recipes/multipage-storyline.md)（对应模板 `workbench-multipage`）
3. **图标查询**：`node scripts/find_icon.mjs 告警 --family status --limit 5`，禁止消费方手绘或用 CSS 篡改包内 SVG 路径与描边结构。

## 资产与工程红线

1. **严格复用公开导出**：只使用随包锁定的公开组件、子路径（`huawei-partner-ai-ui/parts`、`huawei-partner-ai-ui/genui`）和设计 Token；确实缺失的能力才自建，外层标 `pui-custom` 与 `data-pui-name` 并说明原因。
2. **不覆盖组件内部样式**：禁止覆写 `.wb-*`、`.tr-*`、`.partner-ai *` 的内部颜色、字号、圆角、padding 或阴影；脱离 `ChatPanel` 独立渲染 AI 卡片时外层挂载 `.partner-ai-card-theme`（`GENUI_CARD_THEME_CLASS`）。
3. **按钮与交互规范**：同一操作组最多 1 个主要填充按钮；`WorkbenchTabs.size` 仅支持 `small | large`（默认 `small`）；筛选器区分草稿与已应用状态；抽屉/弹窗提交失败保留用户草稿；演示状态不得宣称为服务端已完成。
4. **AI 侧栏协同**：`AssistantHostLayout` 让业务主区、页头与页脚随侧栏收放同步响应；收起 AI 侧栏用 `v-show` 保留对话与进行中的流式请求；非协议业务优先选 `ai-workspace-chat`，并通过 `businessSnapshot` 静默传递业务上下文。
5. **模块组织**：按真实页面职责与跨页复用自然组织 `.vue` / `.ts` 文件，不按固定行数阈值机械拆分。

## 常用脚本入口

```sh
# 1. 查询最匹配模板（含 9 套模板：workbench-list/detail/dashboard/multipage, portal-role-learning, ai-chat/ai-assistant-workspace/ai-workspace-chat, blank）
node scripts/templates.mjs --query "多页激励审批工作台"

# 2. 生成标准 Vue 3 + TS 功能目录
node scripts/new_feature.mjs incentive-hub --template workbench-multipage --out /abs/path/incentive-hub

# 3. 静态契约 + 严格 TS 检查
node scripts/check_vue.mjs /abs/path/incentive-hub --types

# 4. 启动零安装本地开发预览服务器（支持文件保存自动刷新）
node scripts/serve_sfc.mjs --dir /abs/path/incentive-hub

# 5. 启动消费级三库组件 Studio 预览
node scripts/serve_studio.mjs

# 6. 按需导出可转发单 HTML 或完整独立 Vite 工程
node scripts/preview_sfc.mjs --dir /abs/path/incentive-hub --out /abs/path/preview --single --check --types --verify
node scripts/export_project.mjs --feature /abs/path/incentive-hub --out /abs/path/vite-project
```
