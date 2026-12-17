# 接口市场

开放平台 · 业务片段 · huawei-partner-portal-ui@0.4.2

切换分类并搜索接口，查看服务详情和订阅状态。

先筛选再分页，查询发生变化时返回第一页。页数按当前结果总数计算。

## 预览与验收

按名称或编号搜索，打开接口详情。订阅后切换分页，返回查看状态。

翻至第二页后搜索“订单”，确认结果从第一项开始。

## ServiceCatalog.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  PortalSearchField,
  PortalCard,
  PortalButton,
  PortalPagination,
  usePortalValues,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
const entries = [
  {
    code: 'CS002_API',
    title: '订单创建服务',
    description: '从伙伴系统发起订单创建，减少重复录入。',
  },
  {
    code: 'EBG027_API',
    title: '查询 B2B 项目信息',
    description: '查询伙伴项目资料，跟进当前项目。',
  },
  { code: 'ISC001', title: '伙伴库存上报', description: '同步库存信息，核对当前库存数量。' },
  { code: 'PSI001', title: '出货与退货上报', description: '核对上下级伙伴的发货与退货记录。' },
];
const query = ref('');
const page = ref(1);
const size = 2;
const detail = ref('');
const saved = ref(new Set<string>());
const matches = computed(() =>
  entries.filter(({ title, code }) =>
    (title + code).toLowerCase().includes(query.value.trim().toLowerCase()),
  ),
);
const visible = computed(() => matches.value.slice((page.value - 1) * size, page.value * size));
function toggle(code: string) {
  if (saved.value.has(code)) saved.value.delete(code);
  else saved.value.add(code);
}
</script>
<template>
  <div class="pt-directory">
    <PortalSearchField
      v-model="query"
      placeholder="查找接口"
      @update:model-value="page = 1"
    />
    <div class="pt-services">
      <PortalCard
        v-for="entry in visible"
        :key="entry.code"
        variant="display-tinted"
        class="pt-service pt-card--content"
      >
        <small>{{ entry.code }}</small>
        <h3 class="pt-card-title">{{ entry.title }}</h3>
        <p v-if="detail === entry.code">{{ entry.description }}</p>
        <template #actions>
          <div class="pt-actions">
            <PortalButton
              appearance="text"
              size="small"
              :aria-expanded="detail === entry.code"
              @click="detail = detail === entry.code ? '' : entry.code"
            >
              {{ detail === entry.code ? '收起' : '接口详情' }}
            </PortalButton>
            <PortalButton
              appearance="secondary"
              size="small"
              :aria-pressed="saved.has(entry.code)"
              @click="toggle(entry.code)"
            >
              {{ saved.has(entry.code) ? '取消订阅' : '模拟订阅' }}
            </PortalButton>
          </div>
        </template>
      </PortalCard>
    </div>
    <PortalPagination
      v-if="matches.length > size"
      v-model="page"
      variant="simple"
      :total="matches.length"
      :page-size="size"
      aria-label="接口分页"
    />
    <span role="status">{{
      matches.length
        ? '共 ' + matches.length + ' 个接口，已订阅 ' + saved.size + ' 个'
        : '没有匹配的接口。'
    }}</span>
  </div>
</template>
<style scoped>
.pt-directory {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wb-spacing-component-lg);
}
.pt-services {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 252px), 1fr));
  gap: var(--wb-spacing-layout-card-gap);
}
.pt-service {
  grid-column: auto;
  max-width: none;
  min-width: 0;
}
.pt-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wb-spacing-component-sm);
}
.pt-directory small,
.pt-directory span[role] {
  color: var(--wb-color-text-secondary);
  font-size: var(--wb-font-body-s-font-size);
}
.pt-service h3 {
  margin: var(--wb-spacing-component-sm) 0;
}
</style>
```
