# Vue SFC 离线预览

解压完整的 `partner-ui-vue3` Skill 后，使用 Node.js 22.12+ 生成预览。包内包含编译器、依赖声明和锁定的浏览器运行时，命令可离线执行；`node scripts/check_vue.mjs <目录>` 也会自动复用随包 `scripts/preview-toolchain/` 离线编译器，无需额外 `npm install`。源码维护仓使用已安装的维护依赖。

```sh
node scripts/preview_sfc.mjs --dir <feature-or-project-dir> [--out <preview-dir>] [--entry <file>] [--single] [--mode debug|share] [--no-source-tags] [--check] [--types] [--verify | --verify=<steps.json>]
```

- `--dir` 可指向 `new_feature.mjs` 生成的七种功能模块，或独立 Vue 项目。生成模块按 `delivery.json` 选择本地 mock 工厂，把 API 注入既有 `createFeatureRoutes`，使用真实 Vue Router 打开模块路由。
- 独立项目依次查找 `src/main.ts`、`src/main.js`、根目录 `main.ts` / `main.js`、`src/App.vue`、`App.vue`，最后查找 `src/index.ts` / `src/index.js` 和根目录同名文件。用 `--entry` 指定 `--dir` 内的文件可覆盖自动入口。SFC 入口自动挂载。TS/JS 入口负责将应用挂载到 `#app`，并注入页面需要的 mock 或 fixture。
- `--out` 默认是输入目录下的 `preview/`。多文件模式下保留 HTML、`preview-data.js`、`preview-data.css` 及 `runtime/` 的相对位置。用 `--single` 在独立输出目录生成一份可直接复制的 HTML，内置 JS、CSS 和构建时解析到的本地资源。
- 多文件默认 `--mode debug`，带 Vue 运行期警告面板。单文件 `--single` 默认 `--mode share`，使用精简生产运行时，无调试徽标。
- 默认给源码中编译出的原生 DOM 元素添加 `data-vue-source="src/App.vue:12"` 和 `data-vue-component="App"`。组件名优先使用静态声明，其次取文件名。支持属性透传的包内控件会在 DOM 根节点显示调用位置。用 `--no-source-tags` 关闭预览标记，源码始终保持原样。

预览在 Node 编译 TypeScript、Vue 模板和 scoped CSS，并将可达模块与字面量动态导入打入本地脚本。支持相对导入、`@/`、`@scaffold/`、`@templates/` 和随包的 Vue、Vue Router、Workbench、AI UI、TinyRobot、DOMPurify、Markdown-It 公开入口。脚手架和模板别名优先使用项目的 `src/` 或根目录同名文件夹，随后使用 Skill 内同名资产。预览中的 `createWebHistory` 会使用 hash 路由，使 `file://` 下的跳转和刷新留在当前 HTML。

独立项目应提供本地数据，使用静态导入资源与字面量动态路径。Vite 插件、`import.meta.glob`、自定义环境变量、CSS 预处理器、CSS Modules 和外部 SFC 块需要在宿主处理。运行时自行发起的网络请求或外链资源仍由项目控制。完整的 `vue-tsc`、Lint、Vite 构建、mock guard 和宿主验证按 [测试说明](testing.md) 执行。

`RESULT: FAIL` 后的各条 `ERROR:` 给出构建诊断。看到 `RESULT: OK` 后从文件管理器双击 `HTML_PATH`，也可在浏览器通过 `file://` 打开。复核关键交互、源码定位和控制台，运行时错误会显示在页面错误面板。交付时链接实际的 `HTML_PATH`，支持 artifact 的客户端可用 `<artifact type="text/link">实际绝对路径</artifact>`。记录是否使用本地 mock 及浏览器验证结果。

## 检查、验证与独立二开

`--check` 检查组件契约、骨架和测试目录健康。`--types` 增加业务 `.ts` 的 strict 与 noUncheckedIndexedAccess 检查，也可直接运行 `node scripts/check_vue.mjs <feature-dir> --types`。SFC 的 strictTemplates 由宿主 vue-tsc 验证。

`--verify` 验证生成的 HTML，有交互步骤时用 `--verify=<steps.json>`。已有 HTML 可单独验证，报告可选。禁止现场手写 Chrome/CDP/Playwright 脚本。

```sh
node scripts/preview_verify.mjs --html <path> [--steps <steps.json>] [--out <report.json>]
node scripts/export_project.mjs --feature <dir> --out <project-dir>
```

交付离线页面时同时给出 HTML_PATH 和 feature 源码。需要独立二开时再导出工程。导出时使用与功能目录 `delivery.json` 中包版本、来源提交和 SHA-256 一致的完整 Skill。
