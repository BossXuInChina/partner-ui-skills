# 整页配方 2：AI UI 二期与 GenUI 流式卡片接入（`huawei-partner-ai-ui@0.4.0`）

`huawei-partner-ai-ui@0.4.0` 已完整合入二期视觉与 GenUI 适配能力，包含三大正式入口：
- `huawei-partner-ai-ui`：方案 A 整壳入口（`ChatPanel`、`AgreementAssistantPanel`、`AssistantHostLayout` 及全套业务卡片）
- `huawei-partner-ai-ui/parts`：方案 B 拆件入口（仅导入需要的纯卡片与基础组件，无整壳耦合）
- `huawei-partner-ai-ui/genui`：GenUI 目录常量、Prompt 目录导出与流式校验器（`GENUI_CATALOG`、`createGenUiStreamBuffer`、`validateGenUiCard`、`GENUI_CARD_THEME_CLASS`）
- 配套机器契约：`references/genui-catalog.json`

## 模式 1：`ChatPanel` 整壳 + 多卡交错流式保活

适用于业务系统直接托管 `ChatPanel`，后端大模型流式输出 Markdown + 多张 GenUI 卡片（含半截 JSON 增量拼接与交错到达）：

```ts
import {
  ChatPanel,
  AiSummaryCard,
  BusinessTable,
  BusinessNavigationCard,
  IntentClarification,
  InformationSources,
} from 'huawei-partner-ai-ui';
import {
  createGenUiStreamBuffer,
  validateGenUiCard,
  GENUI_CARD_THEME_CLASS,
} from 'huawei-partner-ai-ui/genui';

// 创建多卡交错流式缓冲区：半截 JSON 不会炸组件，合法片段实时输出
const buffer = createGenUiStreamBuffer({
  onCardReady(card) {
    const result = validateGenUiCard(card);
    if (result.ok) {
      // 安全挂载对应组件，空值字段已做容错兜底
    }
  },
});
```

## 模式 2：企业自研 GenUI SDK 外框 + 拆件渲染

适用于宿主已有自己的对话流外框，只需按组件类型注册伙伴卡片：

```vue
<script setup lang="ts">
import {
  AiSummaryCard,
  BusinessTable,
  BusinessNavigationCard,
  IntentClarification,
  InformationSources,
  WorkspaceSmartCard,
} from 'huawei-partner-ai-ui/parts';
import { GENUI_CARD_THEME_CLASS, validateGenUiCard } from 'huawei-partner-ai-ui/genui';
import 'huawei-partner-ai-ui/styles.css';
</script>

<template>
  <!-- 脱离 ChatPanel 单独渲染卡片时，外层挂载 .partner-ai-card-theme 即可获得二期卡片 Token -->
  <div :class="GENUI_CARD_THEME_CLASS">
    <AiSummaryCard text="已为您汇总本季度 3 项高优续签伙伴风险点。" />
  </div>
</template>
```

## 二期视觉与交互注意点

1. **纯二期控件收敛**：`ChatPanel` 默认启用收藏（`bookmark`）、历史置顶与技能菜单；未发布实验控件按二期策略收起。
2. **表格默认直角**：二期 AI 业务表格默认 `0px` 直角，无需手写覆盖圆角。
3. **写页面模型 vs 运行时 GenUI 模型边界**：编写 Vue 页面代码时读组件完整契约（`assets.mjs show`）；给业务侧大模型注入卡片生成协议时，直接引用 `references/genui-catalog.json` 或 `getGenUiPromptCatalog()`。
