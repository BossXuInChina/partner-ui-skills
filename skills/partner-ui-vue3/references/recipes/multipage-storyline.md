# 整页配方 4：多页联动原型与故事线演示（`workbench-multipage`）

需要演示说明、路线、模拟身份或重置时，创建命令加 `--story`，只在 `preview-entry/` 配置左侧故事控制面板。正式业务页只放业务信息与操作。详见 Skill 内 `references/recipes/workbench-story-control.md`。

本配方全面替代已归档的旧版 JS 原型（`partner-ui-pages`），用标准 Vue 3 + TypeScript SFC 直接交付可交互多屏原型，后续交接研发零重写成本。

## 生成起点

```sh
node scripts/new_feature.mjs partner-storyline --template workbench-multipage --out "<目标目录>"
```

## 多屏架构要点

1. **Hash 路由兼容单 HTML**：`preview_sfc.mjs` 自动将 `createWebHistory` 映射为 `createWebHashHistory`，因此多屏切换、深链与刷新在 `http://127.0.0.1` 本地服务和 `file://` / OctoAgent 侧边栏单 HTML 中完全一致。
2. **跨页响应式共享状态**：通过 `store.ts`（Vue `reactive` / `computed`）共享筛选、选中项、审批变更和指标统计，在 A 页完成审批后切回总览页指标实时联动。
3. **无人工体量拆分枷锁**：在 256KB+ 上下文下，按真实业务页面与共享领域模块自然拆分文件，不必为凑 350 行阈值机械切碎代码。
4. **一键交接研发**：当多页原型定稿后，直接运行 `node scripts/export_project.mjs --feature <目录> --out <独立Vite工程目录>` 即可得到完整可二次开发的 Vite + Vue 3 + TypeScript 仓库。
