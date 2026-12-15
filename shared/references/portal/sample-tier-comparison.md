# 认证标准与权益对比

首页与合作 · 业务片段 · huawei-partner-portal-ui@0.4.0

对照四档标准，查看分组权益，带着所选等级进入申请。

标准卡片通过 select 传出等级。用 currentId 标识当前卡片，权益表和申请共享同一等级。

## 预览与验收

选择金牌或银牌的“查看权益”，对照下方的培训权益。业务页可比较全部四个等级。

在业务页选择金牌再点“对比等级权益”，勾选“只看差异”，确认申请仍为金牌。

## TierComparison.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  PortalTierCards,
  type PortalTierItem,
  PortalTable,
  usePortalValues,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
const items: PortalTierItem[] = [
  {
    id: 'gold',
    title: '金牌',
    summary: '通过总经销商采购',
    tone: 'amber',
    sections: [{ title: '能力要求', items: ['中级专业化能力'] }],
  },
  {
    id: 'silver',
    title: '银牌',
    summary: '通过总经销商采购',
    tone: 'blue',
    sections: [{ title: '能力要求', items: ['初级专业化能力'] }],
  },
];
const current = ref('gold');
const columns = [
  { key: 'title', field: 'title', title: '等级' },
  { key: 'training', field: 'training', title: '定制培训' },
];
const rows = computed(() =>
  items
    .filter((tier) => tier.id === current.value)
    .map(({ id, title }) => ({
      id,
      title,
      training: id === 'gold' ? '享有' : '未列明',
    })),
);
</script>

<template>
  <PortalTierCards
    :items="items"
    :current-id="current"
    action-label="查看权益"
    @select="current = $event"
  />
  <h3 class="pt-card-title">当前等级权益</h3>
  <PortalTable
    :columns="columns"
    :rows="rows"
    row-key="id"
    aria-label="当前等级权益"
  />
</template>
```
