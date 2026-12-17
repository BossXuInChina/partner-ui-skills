# 工程交接与复测

首屏可运行时用 --checkpoint 在临时副本检查严格类型、Lint、单测与双宽开场。临时副本自动清理，失败先看终端。最终按需求写验收条件与浏览器操作。把 criteria.json 和 steps.json 放在功能根目录，或显式传 --criteria 与 --steps。保留 delivery.json、preview-entry 和页面 API 的真实类型，更新模板测试与 Mock。执行时只给可信源码，使用 Node 22.13+、pnpm 11.22、Chrome 和依赖缓存或网络。

```sh
node scripts/deliver_feature.mjs --preflight --feature ../feature
node scripts/deliver_feature.mjs --feature ../feature --out ../handoff
node scripts/audit_delivery.mjs ../handoff
```

第一条查业务步骤、组件使用与待确认占位。遇到 UI_GAP 保留公共占位并报告部分完成，详见[组件缺口](../delivery.md#组件缺口)。第二条生成独立工程、双宽浏览器报告、截图、业务证据和工程日志。第三条离线复核结果文件，不重新执行工程。预览脚本仅供迭代，交付目录缺件或任一检查失败保留 incomplete。正式入口使用 createFeatureRoutes 和真实 API；开发入口命名导入唯一 Mock 工厂，保留原文件位置。改 API 后检查类型，勿沿用示例业务测试。

中断前已有 progress.json 且没有 verification.json，原命令加 --resume，指纹不符改用新目录。保留自带 Playwright 日志作补充，统一验收仍须执行。首错查 browser-*.json 的 firstFailure 和 failure-*.png。修复业务或定位后重跑，不能删断言。

同名筛选用 {"action":"click","role":"radio","name":"高风险"}，行内操作加 rowKey 指定唯一单元格，抽屉加 scope。流转后记录会离开待办，回全量列表按编号核对。等助手回答内的动作出现再点击，勿用全页金额代替回答。开关用 Boolean($event)，数组先 Array.isArray 再按业务类型校验，日期控件按签名传参。

## 按需求选择验收条件

完整业务链路用 {"flow":"booking","criteria":[...]}。每个阶段写一个 {id,title,checks} 对象，id 按下表顺序，title 写真实预期。checks 引用步骤中的操作与断言字段，允许中间插入操作。重复断言应从不同的前置动作开始，避免关联早先同名步骤。最后一项必须为行、记录、字段、输入值、错误或行数断言。每个阶段在上一结果后须有新操作和结果断言。刷新须核对同一条记录。交付后解压到新目录再跑 audit_delivery.mjs，核对工程、锁文件、日志及浏览器证据指纹。

|flow|按序必测的 id|
|---|---|
|booking 报名|confirm、conflict、cancel、restore、reload|
|approval 审批|draft、submit、return、resubmit、approve、history、reload|
|assistant 任务|scope、draft、cancel、create、duplicate、complete、reload|

跟踪编号用 expectRow 或 expectRecord。报名确认和取消使用同一编号，刷新验证取消或恢复后的报名记录。审批从草稿至历史始终核对同一单号，刷新验证通过状态。助手创建、旧建议再次操作防重、完成与刷新核对同一新任务，已有任务另测。防重时对任务列表唯一记录断言，完成后再打开旧建议核对文案。

库存等重复行可用双键与精确有序数据单元格，例如 `{"action":"expectRow","key":"杭州仓","withKey":"型号甲","text":"5","cells":["杭州仓","型号甲","5","0"]}`。每个仓库和型号单独检查，确认可用与锁定未互换，刷新后复查。

reload 条件在真实重载前后对同一编号和状态各做一次 expectRow 或 expectRecord。非表格用 expectRecord，selector 选择每条记录容器，key 与 text 必须出现在同一条唯一匹配的可见记录。列表用 expectRow 精确匹配。不同业务或只涉及局部功能时可沿用条件数组，按实际需求增减。禁止为了省事将完整业务改作冒烟测试。

下面是一个独立查询的最小例子。criteria.json：

```json
[{"id":"find","title":"查到已确认的预约","checks":[{"action":"click","text":"我的预约"},{"action":"expectRecord","selector":"li.booking","key":"A01","text":"已确认"}]}]
```

steps.json：

```json
[{"action":"click","text":"我的预约"},{"action":"expectRecord","selector":"li.booking","key":"A01","text":"已确认","capture":true}]
```

关键步骤加 capture:true，至少一张，抽屉要测一次打开和关闭。无指定截图时可自动记录第一次打开的标准抽屉。不同关键状态请勿重复截同一画面。检查器检查已走路径中的溢出、重复导航、模拟控件、部分空内容和抽屉过渡，仍须查看双宽截图，单列视觉评审。

- 工程交付只保留一套可编辑源 project/src/feature。调用行号列在 COMPONENT-USAGE.md。动态组件和故事面板另核对。verification.json 汇总本次交付结果，功能源码中的 DELIVERY.md 是开发草稿。
- 交互脚本分别在两个独立浏览器环境执行，以 1440 和 1280 为主视口各跑一次。单独复测可给 preview_verify.mjs 添加 --primary 1280。没有操作与断言时只记录加载情况，交付状态为 incomplete。步骤通过不能证明未写入的业务断言或视觉质量。
- check_vue --types 仅检查业务 TS。以 project 的 vue-tsc 为完整严格类型依据。使用组件声明支持的属性和事件，处理未知类型收窄、表格行索引和数组空值。Vitest 独立 DOM 在每条测试前重置本地和会话存储。持久化断言放在同一条测试中。
- 预览层沿用 Studio WB-DRAWER-V1 的过渡，右侧横向、底部纵向，200ms，尊重减少动态效果。组件持续挂载，通过 modelValue 控制开合。不要用外层 v-if 强制销毁抽屉。该预览样式仅用于 Skill 预览和导出工程启用 Mock 的开发模式，不随生产构建发布。

## 多角色故事交付

先从需求独立写 criteria.json，逐条列出编号、前置动作与预期，评审时对照原需求检查遗漏。再写 steps.json。步骤使用 JSON 数组。一个条件可以跨多个操作，checks 按顺序匹配步骤的同名字段，允许中间插入操作，最后一项用下列业务断言。两种宽度分别记录实际结果。没有写进条件的需求仍待核实。

```json
[{"id":"R1","title":"刷新后保留审批结果","checks":[
  {"action":"expectRow","key":"A01","text":"已通过"},
  {"action":"reload"},
  {"action":"expectRow","key":"A01","text":"已通过"}
]}]
```

- 创建时用实际姓名传 --users。保留 WorkbenchPageShell、layout.css、StoryControl 和 mountStory。只改 preview-entry/guide.ts 内 description、steps、users。Page.vue 传 tabs、active-tab、title、update:active-tab，列表用 WorkbenchCard、查询和 WorkbenchTable，#overlay 放常驻抽屉。从 ./session 导入 currentUser，身份切换时收起详情并保留业务数据。用 Boolean($event) 收窄开关，检查行字段和数组越界。替换订单测试，覆盖成功和失败恢复。
- 仅对需要刷新保留的本地样例加 --persist，含历史、面板重置和按功能名、版本、路径隔离的存储。仅需内存历史用 --history。Mock 中复用 journal.commit(普通记录, 操作人, 动作) 和 journal.history(id)，读取 before、after、time，避免覆盖前次值。仅存 JSON 样例，不直接 structuredClone 响应式对象。变更结构时升级 storyStorage.ts 的版本。禁用存储时报告受阻。正式数据交给宿主。
- 步骤切换身份用 {"action":"click","selector":".story-handle"} 后接 {"action":"click","scope":"story-panel","text":"审批人"}。selector 仅接受 CSS。覆盖取消、交接与最终查询。审批两端用 expectRow 匹配同一编号和不同状态的完整非操作单元格。持久化必须在同一条件里真实 reload，前后查同一单号和状态，必要时重进列表。
- 检查字段用 {"action":"expectField","scope":"drawer","label":"上次申报客户数","value":"52"}。用 dt/dd、th/td 或在值元素标 data-field="上次申报客户数"。本次值另验。输入用 expectValue + placeholder 或 selector + value。错误用 expectError + text，检查当前抽屉内未遮挡的提示。expectRowCount + count 检查可见行数。scope 可用 drawer、story-panel 或唯一可见区域 CSS。
- 预检只查结构。正式运行带相同 --steps 和 --criteria，核对 acceptance.json 的条件、步骤序号（从 1 开始）及双宽结果。HANDOFF: pass 仅覆盖已执行检查。失败或缺证据保留 incomplete。审看 initial-1280.png、initial-1440.png 和关键抽屉。打包整个交付目录，保留 project/src/feature 与 preview 相对位置，排除 node_modules 和 Skill。
