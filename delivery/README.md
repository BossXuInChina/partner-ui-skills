# 下载与验证 Skill 安装包

[全部 GitHub Releases](https://github.com/BossXuInChina/partner-ui-skills/releases) · [2026-12-12 历史归档](https://github.com/BossXuInChina/partner-ui-skills/releases/tag/skills-archive-20261212) · [完整索引](index.json)

2026-12-12 迁移时核对了 39 个原始 ZIP。35 个存入历史归档，4 个继续使用 [11 月 6 日](https://github.com/BossXuInChina/partner-ui-skills/releases/tag/skills-20261106) 和 [11 月 7 日](https://github.com/BossXuInChina/partner-ui-skills/releases/tag/component-layout-preview-20261107) 已有的下载地址。原始字节和校验和不变。保留历史文件不代表通过新版验收。

## 获取一个历史版本

在 [index.json](index.json) 查找文件名。用 `releaseTag` 打开对应 Release，下载 `file` 最后一段指定的 ZIP，按 `bytes` 和 `sha256` 校验。也可在仓库根目录通过 GitHub CLI 下载并自动核对，例如

```sh
node build/download-installer.mjs partner-ui-vue3-0.3.4.zip
```

两个 Review 0.1.6 的原件不同。`partner-ui-review-0.1.6.zip` 来自 11 月 6 日 Release，`partner-ui-review-0.1.6-local-20261108.zip` 来自本地历史。不要只按版本号挑选文件。

索引中的 `origin` 记录归档之前的来源。GitHub Release 或预发布、历史本地包、验证构建和普通打包的区别仍然保留。原始清单和校验文件在 [provenance](provenance/) 中，文件名以各批次交付时为准。

## 发布与归档

1. 在干净提交上安装锁定依赖。日常用 `pnpm package:lite` 和 `pnpm test:lite`，需要完整离线包时用 `pnpm package:release`。同时验证两种分发方式可执行 `pnpm package:both`，共用一次 Studio 编译。轻量版的三份消费包共享一个按内容命名的 Studio。Canvas 沿用完整包。Release 清单列出本批需要的全部文件。
2. 可在本地运行 `pnpm release:stage skills-YYYYMMDD dist/release-lite` 查看本次新增文件。完整版输入目录用 `dist`。产物放入 `dist/publish/<新标签>/`，只含新增 ZIP、校验与来源文件以及下载说明。同名不同字节将拒绝打包，需提升版本。同一版本的轻量包与完整包使用不同文件名。
3. 在 GitHub Actions 的 **Build skills** 手动选择 main、包类型和全新 Release 标签。留空标签只验证。手动任务会在 Linux 额外执行完整 Node 测试、六套离线模板和 Canvas 浏览器回归。Windows 和 macOS 独立验证均通过后，有新增文件才会创建草稿。检查草稿中的下载地址和权限，经批准后由维护者发布。未变化的 ZIP 沿用原始 Release 链接。不能覆盖或移除已经登记的资产。
4. 发布后运行 `pnpm archive:delivery <已发布标签>`，脚本取回本批清单和引用的文件，核对 SHA-256、ZIP 身份及远端元数据。检查 `delivery/index.json` 和对应来源记录，通过 PR 提交元数据。ZIP 不进源码仓。汇总安装包时也要按 Release 说明下载沿用的旧文件，再执行 `node verify-installers.mjs`。
5. 若只需日常检查，运行 `pnpm verify:delivery`。它离线校验元数据和来源路径。`pnpm verify:delivery:remote` 通过 GitHub CLI 逐个 Release 核对大小和摘要。`pnpm verify:delivery:download` 额外逐包下载并校验原件，适用于迁移和恢复演练。

只更新交付索引、来源记录或仓库根目录 README.md、maintenance.md 的 PR 只校验元数据，不上传安装器。其他 PR 只上传一次跨平台测试所需的临时包，保留 1 天。手动运行保留 7 天。临时包可在跨平台检查完成之前出现，必须以整次工作流结论为准。合入 main 时只复核索引和变更，长期交付使用 GitHub Releases。
