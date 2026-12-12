# 多页联动原型模板（`workbench-multipage`）

适用于多屏故事线演示与跨页联动业务原型（接替原 JS 版的 `partner-ui-pages` 多页场景）：

- 使用真实 Vue 3 + TypeScript SFC 与 `vue-router` Hash 路由（单 HTML `file://` 与本地服务均支持直连跳转和刷新）。
- 通过 `store.ts` 组合式响应式状态在「经营总览 / 激励申报清单 / 待我审批 / 详情抽屉」之间实时同步数据。
- 可直接运行 `node scripts/serve_sfc.mjs --dir <目录>` 启动本地热刷新服务，或 `node scripts/preview_sfc.mjs --dir <目录> --single` 打包为 OctoAgent 侧边栏直开单 HTML。
