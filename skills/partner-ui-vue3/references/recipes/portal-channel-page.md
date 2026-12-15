# 整页配方 3：伙伴官网 Portal 楼层与岗位学习页（`huawei-partner-portal-ui@0.4.0`）

`huawei-partner-portal-ui@0.4.0` 基于 `@workbench/ui-vue3@0.6.0` 构建，提供官网标准页头、Hero 楼层、内容楼层、页脚及 96 个 Portal 运行时别名。组合楼层时先查[样板目录](../portal/samples.md)与[使用规则](../portal.md)。

## 快速脚手架

```sh
node scripts/new_feature.mjs portal-learning-demo --template portal-role-learning --standalone --out "<新目录>"
```

## 样式与主题约束

1. 必须按顺序加载基础样式与 Portal 样式：
   ```ts
   import '@workbench/ui-vue3/styles.css';
   import 'huawei-partner-portal-ui/styles.css';
   ```
2. 共享 Workbench 控件在 Portal 页面中通过 Portal 主题变量自动生效，禁止覆盖 `.wb-*` 内部样式。
3. Portal 页面优先复用公开楼层与别名导出，完整目录见 `references/portal/index.md`，或直接执行：
   ```sh
   node scripts/assets.mjs search --query Portal --package huawei-partner-portal-ui
   ```
4. 离线预览与本地零安装服务均已内置 `huawei-partner-portal-ui` 运行时与样式：
   - 标准包本地服务：`node scripts/serve_sfc.mjs --dir <目录>`
   - OctoAgent 侧边栏单 HTML：`node scripts/preview_sfc.mjs --dir <目录> --single --check --types`
