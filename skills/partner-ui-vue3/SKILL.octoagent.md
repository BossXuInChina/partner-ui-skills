---
name: partner-ui-vue3-octoagent
description: 公司内部 OctoAgent 专版：用伙伴工作台正式消费包（@workbench/ui-vue3@0.6.0、huawei-partner-ai-ui@0.4.0、huawei-partner-portal-ui@0.4.0）编写标准 Vue 3 + TypeScript SFC 源码，并免触发词默认编译为带源码锚点的离线单 HTML，直接通过 <artifact type="text/link"> 在 OctoAgent 侧边栏打开渲染；支持点选回改 .vue 源码及一键导出完整 Vite 研发工程。
---

# 伙伴工作台 Vue 3（OctoAgent 侧边栏直开专版）

涉及官网楼层时，先查[楼层样板](references/portal/samples.md)和[复用规则](references/portal.md)。在 Studio 的「官网 → 资产 → 楼层样板」中操作实例，或用 `node scripts/assets.mjs search --kind recipe --query 楼层样板 --limit 20` 检索。样板提供可复制的 Vue 源码，仅从包中导入实际公开的组件。

以 Vue 3 + TypeScript SFC 为源码，默认零安装编译单 HTML。组件来源见 [source.lock.json](source.lock.json)，Skill 版本见 [skill.json](skill.json)。

使用 `new_feature.mjs` 创建的功能目录，预览和导出会自动同步 [组件清单](references/delivery.md)。交接时查看 `delivery.json` 和 `DELIVERY.md`，在 `customComponents` 补充业务用途。导出工程仍使用 `src/feature/`。

## 默认交付流程

1. **按需选模板和查组件**
   - 新建页面时用 `node scripts/templates.mjs --query "<页面需求>"`。多屏故事线选 `workbench-multipage`，非协议分栏 AI 工作台选 `ai-workspace-chat`，官网楼层选 `portal-role-learning`。
   - 核对接口名用 `node scripts/assets.mjs show --ids wb-table,wb-drawer --view sig`。查用法或无签名时选 `--view quick`，完整类型、默认值和示例用 `--view full`（默认）。只查涉及的组件。
   - 组合页面时可参考 [整页配方](references/recipes/workbench-list-drawer-ai.md)、[AI GenUI 配方](references/recipes/ai-genui-streaming.md) 与 [机器目录](references/genui-catalog.json)。
2. **生成或定位标准 Vue 3 SFC 源码**：
   - 新建页面运行 `node scripts/new_feature.mjs <name> --template <id> --out <源码目录>`（或在目标工作区直接编辑既有 `.vue` 源码）。
   - 多页原型统一使用 Vue 3 + `vue-router`（预览器自动转为 Hash 路由，单 HTML 内无缝切页、刷新和共享状态）。
3. **编写可维护的业务源码**：
   - 按业务职责组织 `.vue`、`.ts`、`api.ts` 和 `mocks/`。
   - 严禁覆盖 `.wb-*`、`.tr-*`、`.partner-ai *` 内部样式；脱离 `ChatPanel` 独立渲染 AI 卡片时挂载 `.partner-ai-card-theme`（`GENUI_CARD_THEME_CLASS`）。
4. **默认零安装编译单 HTML 并校验**：
   ```sh
   node scripts/preview_sfc.mjs --dir <源码目录> --out <同级预览目录> --single --check --types --verify
   ```
   - 单 HTML 默认为精简干净的展示态（无调试徽标），同时**保留 `data-vue-source` 与 `data-vue-component` 源码行号锚点**，便于后续侧边栏点选精确定位回 `.vue` 文件行号。
   - 浏览器验证用内置 `--verify` 或 `preview_verify.mjs`。
5. **侧边栏直开交付**：
   - 确认 `RESULT: OK` 后，回复中**必须输出** `<artifact type="text/link">实际HTML绝对路径</artifact>` 让 OctoAgent 侧边栏直接渲染，并附带可继续编辑的 Vue 源码目录路径与本次使用的本地 mock 说明。

## 后续修改与研发交接

- **局部修改闭环**：用户在侧边栏点选元素或提出修改意见 → 按 DOM 上的 `data-vue-source="src/...:行号"` 直接修改对应 `.vue` 源码 → **复用原源码目录与原预览目录**重新执行第 4 步，覆盖同一 `HTML_PATH` 并再次输出 `<artifact type="text/link">HTML_PATH</artifact>` 刷新侧边栏。
- **交接研发（一键导出完整工程）**：原型定稿需要移交前端团队二次开发时，运行：
  ```sh
  node scripts/export_project.mjs --feature <源码目录> --out <独立Vite工程目录>
  ```
- **在侧边栏浏览三库组件预览（消费级 Studio）**：当用户想查看 Workbench `0.6.0` / AI UI `0.4.0` / Portal `0.4.0` 组件效果与属性调参时，直接向侧边栏输出随包离线单文件 Studio 路径：
  `<artifact type="text/link"><Skill绝对路径>/assets/studio/studio-standalone.html</artifact>`（支持三栏调参、Card/Drawer/Modal 边界框、视口切换及侧边栏页内「整页舞台展开」）。

## 资产与视觉红线

1. 先查真实公开契约（`assets.mjs search/show`），不猜 props、事件或插槽；缺失能力才自建并标 `pui-custom`、`data-pui-name`。
2. 同一操作组最多 1 个主按钮；`WorkbenchTabs.size` 仅支持 `small | large`；筛选区分草稿与已应用状态；表单/抽屉失败保留草稿；演示态不宣称为服务端完成。
3. 需求画布交接 `generation-brief.json`（`design-handoff/1`）直接作为已确认范围输入：仅生成 `use-existing-components` 区块，`excludedParts` / `exclusions` 不绘制。
4. 图标查询使用 `node scripts/find_icon.mjs <关键词>`，禁止消费方自绘或用 CSS 篡改已登记 SVG 路径。
