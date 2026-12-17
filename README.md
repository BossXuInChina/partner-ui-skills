# Partner UI Skills

独立的PWP伙伴工作台正式消费与复查仓库（基于 `@workbench/ui-vue3@0.6.0`、`huawei-partner-ai-ui@0.4.0` 二期 GenUI 适配版与 `huawei-partner-portal-ui@0.4.0` 正式消费包）：

- **`partner-ui-vue3`（标准版 · 默认本地服务器）**：面向本地 IDE / CLI Agent 与产品工程仓库，唯一页面生产入口，提供 9 套 Vue 3 + TypeScript SFC 模板（含 `workbench-multipage` 多页联动模板、`portal-role-learning` 与 `ai-workspace-chat`）、零安装本地热刷新服务 `serve_sfc.mjs` 与消费级三库 Studio `serve_studio.mjs`。
- **`partner-ui-vue3-octoagent`（OctoAgent 侧边栏专版）**：与标准版同仓单源维护，免触发词默认调用 `preview_sfc.mjs --single --check --types --verify` 产出带 `data-vue-source` 源码锚点的离线单 HTML，并输出 `<artifact type="text/link">` 在 OctoAgent 侧边栏直开；支持点选回改 `.vue` 源码、一键 `export_project.mjs` 导出完整 Vite 工程，并随附单文件 Studio（`assets/studio/studio-standalone.html`）。
- **`partner-ui-review`**：静态契约与浏览器视觉/交互复查。
- **`design-requirement-canvas`**：需求大图拆解与 `generation-brief.json` 交接，下游统一直连 `partner-ui-vue3`。
- *已冻结归档*：旧 JS 原型版 `partner-ui-pages` 已移出正式消费发版清单（历史版本见 [交付索引](delivery/README.md)）。

```sh
node build-skills.mjs  # 冻结安装、校验锁定包、构建并检查分发目录和 ZIP
pnpm test:canvas   # design-requirement-canvas：Python 单测 + DOM + 浏览器回归
```

`build` 重新计算生成结果，发现手工修改、缺失文件或额外组件页就失败，不会悄悄覆盖。输出为 `dist/partner-ui-vue3.zip`、`dist/partner-ui-vue3-octoagent.zip`、`dist/partner-ui-review.zip` 和 `dist/design-requirement-canvas.zip`；`design-requirement-canvas` 不消费锁定包，按原样打包；其余三包解压后均可独立安装，随附锁定 tarball、完整契约、整页配方与三库消费级 Studio。

## 轻量消费包

运行 `pnpm run build:lite`。和标准构建一样，脚本先核对锁包和生成结果。输出在 `dist/lite/`，不会覆盖 `dist/` 下的完整版和版本交付文件。用同目录的 `SHA256SUMS` 校验 ZIP。运行 `pnpm run test:lite` 在独立的临时目录中检查这些压缩包。

- Vue、OctoAgent 和 Review 沿用完整包的 Skill 名称。每个名称选择一个版本，解压到空目录后安装。需要的组件契约、模板、离线编译器、锁包和许可仍在相应包内。Review 轻量版附带静态复查所需的 TypeScript 和 Vue 编译器，未安装依赖的源码目录也能复查。Canvas 本身不带 Studio。
- 日常生成页面、预览 SFC 或查询组件时无需安装 Studio。完整包仍使用 `pnpm build` 生成。
- 需要浏览三库 Studio 时，将同批 `studio.zip` 解压到某个 Skill 的 `assets/` 下，再运行 `node scripts/serve_studio.mjs`。OctoAgent 可以使用 `assets/studio/studio-standalone.html`。
- 多个本地 Skill 也可以共享一份解压后的目录。运行 `node scripts/serve_studio.mjs --root /path/to/studio`，指向含有 `index.html` 的目录。字体原件和许可随附加包提供。

## 获取独立安装包

从 [GitHub Releases](https://github.com/BossXuInChina/partner-ui-skills/releases) 获取已发布的独立安装包。下载历史版本、校验原件和发布流程见 [交付索引](delivery/README.md)。解压后，将直接包含 `SKILL.md` 的文件夹放入客户端 Skill 目录。产品资格以各版本原始记录为准。

维护者使用 Node 24.21.0、pnpm 11.22.0 和 Python 3，先运行 `pnpm install --frozen-lockfile`。轻量版执行 `pnpm package:lite`，完整离线版执行 `pnpm package:release`。两者分别在 `dist/release-lite/` 和 `dist/` 生成版本包与校验文件。不同版本可共存，同名文件的字节必须一致。Windows 默认使用 `python`，可通过 `SKILLS_PYTHON` 指定其他路径。

发布需要在 main 手动选择包类型和新标签。普通 CI 不发布。仅在发布之后用 `pnpm archive:delivery <标签>` 登记本批来源与校验和。日常 `pnpm verify:delivery` 无需检出历史 ZIP。

维护升级时先更新 `vendor/`、锁中的版本/SHA-256/完整 commit 和根依赖路径，再运行 `pnpm install`、`pnpm generate`，评审生成差异并执行 `pnpm test`、`pnpm test:templates`、`pnpm verify:harness`、`pnpm build`。`generate` 是明确的再生成命令；普通构建只检查漂移。发布频率由用户决定，仓库没有推送、注册表发布或自动升级动作。

`source.lock.json.studioBaseURLs` 是本机开发服务默认地址，可按实际服务修改后再生成；生成参考中的 Studio 路径来自包。Workbench 和 AI UI 使用各自发布的结构化元数据，保留资格声明。Portal 的楼层及 API 索引从其公开声明生成，别名链接到对应的 Workbench 资产。

## Portal 岗位学习 Demo

`partner-ui-vue3` 和 `partner-ui-review` 可按包名检索 Portal 的公开楼层及 API。修改已有 Collection 场景时使用该场景自己的 Vue 工程和锁包。新建独立 Demo 可从 `partner-ui-vue3` Skill 根目录运行以下命令：

```sh
node scripts/templates.mjs --query "Portal 岗位学习"
node scripts/new_feature.mjs portal-learning-demo --template portal-role-learning --standalone --out ./portal-learning-demo
```

在生成目录执行 `pnpm install --frozen-lockfile` 后，可用 `pnpm dev` 本地预览、`pnpm test` 运行单测、`pnpm build` 检查类型并构建。用 `pnpm run build:standalone-html` 在 `dist-offline/index.html` 生成离线单文件。UI 和模拟数据分别在 `pages/portal-role-learning/Page.vue` 和 `pages/portal-role-learning/mocks/api.ts`。省略 `--standalone` 时生成供已有宿主接入的 Vue 模块。

原始六个 HTML 模板、页面脚本、原型 helpers 与 HarmonyOS 字体字节保留。字体只以原始文件随原型分发，未转换或内联到运行时；具体声明见原型 Skill 的字体目录。包来源与输入迁移记录在 `build/input-provenance.json`。

Vue 验证工程位于打包后的 `dist/partner-ui-vue3/assets/harness`。`pnpm verify:harness` 使用它自己的冻结依赖，执行类型、Lint、格式、规则、组件与组合逻辑测试、生产构建、预览及六路双视口 smoke，并实际验证 mock 拒绝路径。QA 网络桩只在独立 Node 测试进程注入，生产导入图不含 mocks；公司的真实 API 仍未验证。普通参考/原型测试不重复安装此工程。

## 按需查询组件

在标准版 Vue、OctoAgent 或 Review 的独立 Skill 根目录运行，无需安装或联网。已知 ID 可跳过 `search`，按任务选一种视图。

```sh
node scripts/assets.mjs search --query "数值" --kind block --limit 5
node scripts/assets.mjs show --ids wb-table,wb-drawer --view sig  # 接口签名
node scripts/assets.mjs show --id wb-metric-card --view quick    # 用法与规则
node scripts/assets.mjs show --id wb-metric-card                  # 默认 full，完整契约与示例
```

查询只读随包参考资料。宿主版本、项目锁和运行时需单独验证。GitHub 的 Download ZIP 包含维护源码，构建后分别加载 `dist/<skill>/`（直接含 `SKILL.md` 的一层）。历史评估与验证边界见 [复评说明](review/context-quick-reference.md)。

## 多 JS 离线项目 · Pages 0.3.0

在独立 Skill 根目录执行，无需 npm install：

```sh
node scripts/new_project.mjs --out ./my-demo --title "伙伴经营工作台"
node scripts/project_index.mjs ./my-demo --query 伙伴
node scripts/assets.mjs search --query 表格 --limit 5
node scripts/assets.mjs show --id wb-table
node scripts/catalog.mjs --name WorkbenchTable   # 旧接口，行为不变
node scripts/check_project.mjs ./my-demo
node scripts/emit_project.mjs ./my-demo
node scripts/emit_project.mjs ./my-demo --single
```

源码按 components、blocks、pages、state、fixtures 和 styles 分开；`out/index.html` 加载多个本地 JS，`out-single/index.html` 可单独分享。支持页面依赖闭包、反向依赖查询、跨页共享状态与真实组件。上述兼容命令保留完整 runtime；组件按需导出使用下面的显式选项。详见 [项目合同](skills/partner-ui-pages/references/project.md)。

维护者运行 `pnpm test:projects` 可复查模块合同、独立消费和两种 file:// 交付的完整示例旅程。模块化为有限上下文提供按需读取边界，128k Agent 多轮任务成功率尚无基准结论。

使用 `@workbench/ui-vue3` 0.5.1-dev.20261126.6 及包含该改动的版本时，加载主样式后，页面根节点与普通滚动容器的原生滚动条默认继承 `WorkbenchScrollbar` 的视觉皮肤。Firefox 原生滚动条使用 `thin` 与同源颜色。

## 组件按需导出预览 · 2026-11-07

在新生成的项目上启用 `--components`，消费端只需要 Node，不需要 npm install 或网络：

```sh
node scripts/emit_project.mjs ./my-demo --components
node scripts/emit_project.mjs ./my-demo --components --single
node scripts/emit_project.mjs ./my-demo --components --page partners
```

分别生成 `out-components/`、`out-components-single/` 或指定页的依赖闭包。组件、内部模块、所属完整样式、原始图标及相关资源一起选择；Vue 和基础 Token 为共享底座。两种交付共用相同运行时和 `closureHash`，`component-report.json` 记录来源、内部依赖、样式归属、图标与实际字节。构建工具只随消费包提供，不进入 Demo。

消费包的 `assets/components/catalog.json` 指向按组件命名的 JS/CSS。内部代码和共享样式按来源收拢，图标资产单独保存。存储布局保留模块级依赖关系，构建仍按实际使用选择资源。

动态组件/图标与可选聊天 renderer 使用项目 `resources.json` 明确范围，不自动退回全量。脚手架已经提供 `renderers: []`，保留 ChatPanel 原生文本回复。维护实现、声明格式、源码补充锁及验证边界见 [组件按需打包说明](build/components/README.md)。本轮保持 Skill 指令和版本元数据不变，以独立 preview 归档交付；既有版本归档不覆盖。

## 从包生成的 Partner UI 图库

维护仓只跟踪 Studio 源码、`shared/gallery/metrics.json` 和 `build/generated-files.json` 里的逐文件摘要。首次检出后执行 `pnpm install --frozen-lockfile`。`pnpm gallery:serve` 会在本地准备经过校验的 Studio，再启动 HTTP 预览。构建命令也会自动准备 Studio。`pnpm generate` 用于源码或锁包调整后刷新快照。生成的静态资源按内容缓存在 `.cache/studio-*`，无需提交。缓存有未登记的文件或被改动时会停止，先保留需要的改动并移走对应缓存目录，再重新构建。

完整版安装包可直接运行 `node scripts/serve_studio.mjs`。离线入口位于 `assets/studio/studio-standalone.html`，可用 Chromium 双击打开。轻量版按安装说明解压同批共享 Studio 后也提供这两个入口。

Studio 沿用 Workbench Preview Studio `4dbf0b7d` 的四栏布局。最左栏上方切换工作台、AI、官网，再进入「基础」或「资产」。首次打开显示资产，也可用 `?mode=foundation` 直达基础规范。主题和取值方案位于最左栏底部。

基础规范从锁定发布包读取。Workbench 使用 `tokens.json` 和 `icons.json`，AI UI 使用样式变量和 40 个独立 SVG，Portal 使用官网样式、Portal Profile 与实际引用的 Workbench Token 和图标。选择条目后可在检查器查看来源、复制变量名或图标名称，并核对浅色和深色取值。

资产库包含 77 个 Workbench 资产、22 个 AI UI 二期与 GenUI 资产、19 个 Portal 组件与布局、15 个楼层样板。选择「官网 → 资产 → 楼层样板」，可以操作实例、查看组装与验收说明、复制原始 Vue 源码。右栏先显示预设和组件属性，画布宽度通过属性下方的下拉选择。浮层挂载在画布 iframe 内，整页预览继承编辑值、主题、取值方案和预设。离线文件复用同一份样式与脚本负载，在页内展开整页舞台。

HarmonyOS Sans 使用 Workbench Studio 随附的原始字体。授权文本随 `assets/studio/FONT-LICENSE.txt` 和离线 HTML 一并分发。

两包的 `components.schema.json` 原始字节由 source.lock.componentsSchemaSha256 校验。维护仓仍是组件规范源头，消费参考和图库只使用 vendor 的发布产物；源码补充仅用于可复现的组件资源编译，不扩展公开 API 或晋升资格。

## 本地交付

`pnpm package:release` 产出 4 个以各自 `skill.json` 版本命名的 ZIP、`dist/release-manifest.json` 和 `dist/SHA256SUMS`。清单记录 ZIP 校验和、源码提交及工作区是否有未提交变更、锁定组件包版本与来源；普通 ZIP 与版本 ZIP 字节相同。该命令不推送或上传。

[维护升级](maintenance.md) 规定“升级公开包 → 再生成 → 新会话重跑 T1–T3 → 更新清单/归档”；[CHANGELOG](CHANGELOG.md) 记录本批内容。可审查试验与复跑入口位于 trials/t1、trials/t2、trials/t3，历史收据只支持其记录的来源，不代表真实公司环境。

## 历史页面复查候选 · 2026-11-06（不是当前来源状态）

新增 `skills/partner-ui-review`，版本 0.1.5；Vue Skill 为 0.1.1，pages 保持 0.1.0。构建和本地交付生成三个独立 ZIP；发布清单记录各自版本和相同合格来源锁。静态引擎维护于 `shared/static`，生成器分发，禁止手改生成副本。

本批未升级来源锁：目标 Workbench `20261104.5` 的所有发布元数据均标记 `sourceHasLocalChanges=true`，无法通过既有验证。保留 Workbench/AI UI `20261031.1`；新包引用核对、模板/harness 与新锁 T1–T3 资格不可称完成。页面 Demo 的切换图标是已知陈旧资料错误，仍会导致 check:ui/verify 非零。

复查命令、自动测量边界及 AI 交接见 [review Skill](skills/partner-ui-review/SKILL.md)。截图和测量是候选证据，未验证项必须随报告交付。
