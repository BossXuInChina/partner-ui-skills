# 伙伴官网 Portal 页面规则

## 选对页面入口和依赖

在 Collection 里先读场景的 `demo.json`、`delivery.json` 和 `vue3/pnpm-lock.yaml`，再查实际 `.tgz` 或已安装包的公开入口。已有 Vue 项目沿用自己的路由、组件包、壳和构建命令。Portal 使用哪套 Workbench 取值，以目标工程的 Workbench 锁包为准。

| 页面形态 | 用法 |
| --- | --- |
| 独立官网页面 | 使用该工程的 `PortalSiteLayout` 承载官网页头、内容滚动区和页脚。Portal 楼层按公开 props 传内容，路由在官网工程登记。 |
| 复用 Portal 已有演示路由 | 目标锁包公开 `huawei-partner-portal-ui/demo` 时，可用 `PortalDemoSite`。从该版本的类型核对 `route`、`linkPrefix` 和 `workbenchHref`，并按入口说明加载演示样式。 |
| 工作台内的 Portal 路由 | 沿用工作台宿主，在目标路由进入时启用 Portal 取值，离开时恢复原状态。已有路由切换、页脚和滚动容器由宿主管理。 |

Portal 主包提供官网楼层和共享组件别名，例如 `PortalFloor`、`PortalHero`、`PortalButton`。工程已有本地 Portal 壳时，可直接沿用它和现有 Workbench 锁。[Portal API 清单](portal/index.md) 从 Skill 锁定的公开类型生成。共享别名的 API 来自同一消费锁的 Workbench 类型。项目使用其他版本时，按项目的实际导出及 `.d.ts` 校对差异。

```sh
node scripts/assets.mjs search --package huawei-partner-portal-ui --query "官网楼层"
node scripts/assets.mjs search --package huawei-partner-portal-ui --query "update:modelValue"
node scripts/assets.mjs show --id portal-site-layout
```

## 从样板开始

进入消费版 Studio 的「官网 → 资产 → 楼层样板」，或查阅[楼层样板目录](portal/samples.md)。用 `node scripts/assets.mjs search --query 楼层样板` 查找组合实例，用 `node scripts/assets.mjs show --id sample-tier-comparison` 读取单个案例。样板名称对应可复制的 Vue 文件，项目只从消费包导入源码列出的公开依赖。将示例数据、图片和跳转替换成目标项目的内容。

- 完整楼层用 `PortalFloor` 统管版心和标题。标题与说明居中。桌面顶部留 72 px，标题区到内容留 48 px，有页签时上下各留 32 px。窄屏让 `PortalFloorTabs` 独立滚动。
- 横幅按场景选择。桌面搜索和学习栏目高 350 px（搜索区 272 px，贯穿入口 78 px），资料子页及供应链方案高 400 px，经销商与开放平台主视觉高 440 px。文案整体垂直居中，窄屏允许内容撑高。
- 业务片段放入现有楼层，避免重复套版心。重点卡片可用 `vPortalCardGlow`。操作跳转用 `PortalTextAction`，14 px 文字配 10 px 箭头，16 px 配 12 px，悬停不加下划线。卡片只有一个主要入口，独立收藏操作保留。

## 公开组件、取值和宿主

- 筛选项用 [PortalFilterChips](portal/sample-tool-filter.md)，多行条件用 [PortalFilterPanel](portal/portal-filter-panel.md)。例如技术方向、授课方式各绑定一个筛选值。禁止用按钮循环或切换 appearance 表示选中。查询、重置属于动作，可以用按钮。
- 同一操作区默认至多一个强调填充按钮。PortalButton 省略 appearance 等同 primary。列表、卡片网格和场次行的重复操作用 secondary 或 text，主操作留给区域级任务。弹窗与页面分别判断，允许区域内没有主按钮。
- 适用时使用 Portal 公开别名和 Workbench 共享组件。按钮通过公开的 `large` / `medium` / `small` 档位选择。颜色、排版、圆角、页面版心和楼层间距以实际 Workbench 包的 `profiles/portal.json`、`profiles/portal.css` 和基础 Token 为准。保留其中的 `confirmed`、`proposed` 状态。
- `PortalSiteLayout` 使用 `usePortalValues()` 管理 `<html data-wb-profile="portal">`，让 Teleport 到 `body` 的浮层也能获得 Portal 取值。独立渲染单页时可沿用工程的 `usePortalValues()`。混合宿主应指定一个负责启用和恢复取值的入口，同时展示不同取值的页面时需采用独立文档边界。
- 页面和业务楼层负责外层布局、内容及响应式，组件内部样式走公开 API。Portal 自有样式沿用 `pt-` 命名和局部作用域。Portal 公共楼层由维护仓的 `src/portal/` 承载，故事线专用模块随对应页面与数据维护。
- 用安装树核对 Portal 的 Workbench peer 与宿主实际消费的版本。若 Portal 发布元数据记录的构建依赖与宿主实际锁包不同，记录这组配对并实测导航、浮层和取值恢复。

## UCD 场景对照

| 场景 | 已验证的做法与边界 |
| --- | --- |
| 岗位学习 | 独立工程以本地 `PortalSiteLayout` 承载官网页面，公共组件和取值来自 Workbench 包。离线 HTML 支持能力发展、岗位学习和课程详情，可用面包屑返回。离线版「继续学习」保留范围提示，课程播放页走标准 Vue 3 站点。 |
| 个人中心认证 | 我的证书使用 Workbench 取值，认证详情路由启用 Portal 取值。检查从重新认证进入详情、打开规则弹窗，再返回我的证书并确认取值恢复。这是混合宿主的场景例子。 |

两条链路覆盖官网壳及混合路由的关键行为。源仓其他楼层和页面类型按实际需求查阅对应规则、源码和路由。场景样式、路线和模拟业务数据各自随源场景维护。

Vue3 Skill 的 `portal-role-learning` 模板提供学习概览、学习级别切换与课程详情。可用 `node scripts/templates.mjs --query "Portal 岗位学习"` 找到独立 Demo 的生成命令。楼层与数据分别维护在 `pages/portal-role-learning/Page.vue` 和 `pages/portal-role-learning/mocks/api.ts`。学习业务接口见同目录的 `api.ts`。

## 验收

- 在目标工程运行既有的冻结安装、构建和相关测试。官网页面按目标视口检查，参考 Portal 源仓覆盖的桌面 1920 与窄屏 390。检查导航、楼层重排、无横向溢出、浮层、返回和焦点表现。
- 对混合宿主检查进入前、进入后、返回后三个阶段，并实际打开浮层核对 Portal 取值是否继承。交付离线 HTML 时，从解压后的文件验证该版本支持的路由、后退及必要资源，按实际结果记录页面错误、资源失败和 HTTP 请求。
- Collection 场景在根目录用 `node scripts/verify-delivery.mjs <场景 ID>` 核对锁包、锁文件与离线 HTML，再按场景 README 重建并验证。岗位学习可用场景自身的 `test:journey`，传入 `PORTAL_UCD_HTML` 时同时验证离线版。

## 规则来源

- 官网楼层、路由、包入口和安装约定见 [Portal 工程说明](https://github.com/BossXuInChina/huawei-partner-portal/blob/3f4995e3ff39527ab33113e0a12bde1f164e571f/README.md) 与 [Portal 组件使用规则](https://github.com/BossXuInChina/huawei-partner-portal/blob/3f4995e3ff39527ab33113e0a12bde1f164e571f/.agents/skills/portal-component-usage/SKILL.md)。
- 取值来源、理由和状态见 [Workbench Portal 取值档](https://github.com/BossXuInChina/huawei-partner-workbench-harness/blob/651d5bb52c6f91471c6e2269977f854ea3ef706f/config/value-profiles/portal.json)。
- UCD 场景范围和复跑方法见 [岗位学习](https://github.com/BossXuInChina/huawei-partner-demo-collections/tree/e07922459392b01750e98115eb2ca1def87a7689/demos/岗位学习) 和 [个人中心认证](https://github.com/BossXuInChina/huawei-partner-demo-collections/tree/e07922459392b01750e98115eb2ca1def87a7689/demos/个人中心认证)。
