# 多页联动原型模板（`workbench-multipage`）

需要演示说明、路线、模拟身份或重置时，创建命令加 `--story`，只在 `preview-entry/` 配置左侧故事控制面板。正式业务页只放业务信息与操作。详见 Skill 内 `references/recipes/workbench-story-control.md`。

适用于多屏故事线演示与跨页联动业务原型（接替原 JS 版的 `partner-ui-pages` 多页场景）：

- 使用真实 Vue 3 + TypeScript SFC 与 `vue-router` Hash 路由（单 HTML `file://` 与本地服务均支持直连跳转和刷新）。
- 通过 `store.ts` 组合式响应式状态在「经营总览 / 激励申报清单 / 待我审批 / 详情抽屉」之间实时同步数据。
- 可直接运行 `node scripts/serve_sfc.mjs --dir <目录>` 启动本地热刷新服务，或 `node scripts/preview_sfc.mjs --dir <目录> --single` 打包为 OctoAgent 侧边栏直开单 HTML。
