# 搜索与快捷入口

资料与工具 · 横幅 · huawei-partner-portal-ui@0.4.2

搜索资料、点选热词，或直接定位售前、售后和推荐内容。

输入、搜索热词和快捷入口共同更新查询。站内定位可为入口设置 target，由横幅处理滚动和焦点。

## 预览与验收

输入“网络”或点选热词，再用“全部资料”恢复列表。

点击“网络”热词再清空，应恢复全部结果。业务页的售后入口可直达对应楼层。

## ResourceSearch.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { PortalSearchBanner, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ image?: string }>();
const resources = ['网络规划指南', '存储产品手册', '网络设备配置示例'];
const query = ref('');
const matches = computed(() => resources.filter((name) => name.includes(query.value.trim())));
</script>

<template>
  <PortalSearchBanner
    v-model="query"
    title="伙伴资料中心"
    highlight="资料中心"
    placeholder="搜索文档"
    :keywords="['网络', '存储']"
    :image="image"
    :entries="[{ label: '全部资料' }, { label: '产品手册' }]"
    @select="query = $event === '全部资料' ? '' : $event"
  />
  <p role="status">找到 {{ matches.length }} 份资料</p>
  <ul>
    <li
      v-for="title in matches"
      :key="title"
    >
      {{ title }}
    </li>
  </ul>
</template>
```
