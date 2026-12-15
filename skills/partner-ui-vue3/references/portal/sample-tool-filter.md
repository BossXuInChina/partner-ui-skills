# 工具筛选与收藏

资料与工具 · 业务片段 · huawei-partner-portal-ui@0.4.0

组合产品和类型筛选，切换排序，查看已收藏的工具。

先按产品筛选，再叠加收藏条件。收藏状态跟随工具，列表为空时保留调整条件的入口。

## 预览与验收

收藏园区规划工具，再按类别筛选，勾选“只看收藏”。

勾选“只看收藏”，取消最后一项收藏后仍可清除条件。

## ToolFilter.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  PortalFilterChips,
  PortalIcon,
  PortalInformationCard,
  PortalButton,
  PortalCheckbox,
  usePortalValues,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
const categories = ['全部', '网络', '存储'].map((value) => ({ value, label: value }));
const items = ref([
  {
    product: '网络',
    name: '园区规划工具',
    saved: false,
    icon: '层级/尺寸=24',
    task: '根据终端数量估算接入规模。',
  },
  {
    product: '存储',
    name: '容量估算工具',
    saved: true,
    icon: '设备/尺寸=24',
    task: '输入增长率和保留周期，预估所需容量。',
  },
]);
const category = ref('全部');
const onlySaved = ref(false);
const tools = computed(() =>
  items.value.filter(
    (item) =>
      (category.value === '全部' || category.value === item.product) &&
      (!onlySaved.value || item.saved),
  ),
);
</script>

<template>
  <div class="pt-filter">
    <PortalFilterChips
      v-model="category"
      :items="categories"
      aria-label="产品分类"
    />
    <PortalCheckbox
      v-model="onlySaved"
      label="只看收藏"
    />
    <div class="pt-tools">
      <PortalInformationCard
        v-for="tool in tools"
        :key="tool.name"
        class="pt-tool pt-card--content"
        variant="display-tinted"
      >
        <template #icon>
          <span class="pt-tool-icon"><PortalIcon :name="tool.icon" /></span>
        </template>
        <template #content>
          <strong>{{ tool.name }}</strong>
          <p>{{ tool.task }}</p>
        </template>
        <template #actions>
          <PortalButton
            size="small"
            appearance="secondary"
            :aria-pressed="tool.saved"
            @click="tool.saved = !tool.saved"
            >{{ tool.saved ? '取消收藏' : '收藏' }}</PortalButton
          >
        </template>
      </PortalInformationCard>
    </div>
    <p
      v-if="!tools.length"
      role="status"
    >
      该分类下没有已收藏的工具。
    </p>
  </div>
</template>

<style scoped>
.pt-filter {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wb-spacing-component-lg);
}
.pt-tools {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 236px), 1fr));
  gap: var(--wb-spacing-layout-card-gap);
}
.pt-tool {
  min-width: 0;
  max-width: none;
  grid-column: auto;
}
.pt-tool-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  background: var(--wb-color-info-primary-subtler);
  color: var(--wb-color-info-primary);
  border-radius: var(--wb-radius-lg);
}
.pt-tool p {
  margin: var(--wb-spacing-component-sm) 0 0;
  color: var(--wb-color-text-secondary);
}
</style>
```
