# 供应链上报流程

开放平台 · 业务片段 · huawei-partner-portal-ui@0.4.2

沿流程节点查看协议，按业务场景对照上报要求。

节点顺序决定流程方向，节点的 tag 描述进入该节点的连线。流程和说明表共用一份场景数据。

## 预览与验收

切换发货和退货，查看物流方向与表格中的参与方。

从发货切换到退货，检查流转方向和参与方同时变化。

## SupplyFlow.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { PortalFlowRow, PortalTabs, PortalTable, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
const items = [
  { value: 'ship', label: '发货' },
  { value: 'return', label: '退货' },
];
const selected = ref('ship');
const points = computed(() => (selected.value === 'ship' ? ['仓库', '伙伴'] : ['伙伴', '仓库']));
const nodes = computed(() =>
  points.value.map((label, index) => ({
    label,
    icon: label === '仓库' ? '项目/尺寸=24' : '设备/尺寸=24',
    tag: index === 1 ? '物流' : undefined,
  })),
);
const columns = [
  { key: 'step', field: 'step', title: '环节' },
  { key: 'owner', field: 'owner', title: '参与方' },
];
const rows = computed(() =>
  points.value.map((owner, index) => ({ step: index ? '签收' : '发出', owner })),
);
</script>

<template>
  <div class="pt-delivery">
    <PortalTabs
      v-model="selected"
      variant="segment"
      :items="items"
      aria-label="业务场景"
    />
    <PortalFlowRow
      :nodes="nodes"
      aria-label="流转方向"
    />
    <PortalTable
      :columns="columns"
      :rows="rows"
      row-key="step"
      aria-label="参与方"
    />
  </div>
</template>

<style scoped>
.pt-delivery {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wb-spacing-layout-section-gap);
}
</style>
```
