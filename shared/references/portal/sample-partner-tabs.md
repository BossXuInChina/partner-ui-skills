# 伙伴身份切换

首页与合作 · 业务片段 · huawei-partner-portal-ui@0.4.2

切换伙伴类型，核对人物、介绍、子类型和申请入口。

用一份选中值同步人物、合作方向和操作。切换身份时，清空旧身份的子选项。

## 预览与验收

切换伙伴身份，查看对应的业务说明和准备事项。

在服务伙伴和经销商之间切换，确认介绍和下一步随之变化。

## PartnerTabs.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { PortalFloorTabs, PortalButton, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ images?: string[] }>();
const roles = [
  { value: 'sale', label: '经销商', action: '查看认证要求', tip: '按目标等级核对业绩和产品方向。' },
  {
    value: 'service',
    label: '服务伙伴',
    action: '查看服务方向',
    tip: '根据交付、运维或培训能力选择方向。',
  },
  {
    value: 'solution',
    label: '解决方案伙伴',
    action: '查看合作准备',
    tip: '准备行业案例与方案验证资料。',
  },
];
const role = ref(roles[0].value);
const current = computed(() => roles.find((item) => item.value === role.value)!);
const index = computed(() => roles.indexOf(current.value));
const summaries = [
  '面向客户销售产品，配套提供咨询和服务。',
  '为客户提供交付、运维与技术支持。',
  '整合产品与行业经验，联合开发和交付方案。',
];
const detail = ref('');
</script>

<template>
  <PortalFloorTabs
    v-model="role"
    :items="roles"
    aria-label="伙伴类型"
    @update:model-value="detail = ''"
  />
  <section class="pt-role-summary">
    <div>
      <h3 class="pt-card-title">{{ current.label }}</h3>
      <p>{{ summaries[index] }}</p>
      <PortalButton
        appearance="secondary"
        :aria-expanded="!!detail"
        @click="detail = detail ? '' : current.tip"
        >{{ detail ? '收起说明' : current.action }}</PortalButton
      >
      <p role="status">{{ detail }}</p>
    </div>
    <img
      v-if="images?.[index]"
      :src="images[index]"
      alt=""
    />
  </section>
</template>

<style scoped>
.pt-role-summary {
  margin-block-start: var(--wb-spacing-component-lg);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-evenly;
  border-radius: var(--wb-radius-lg);
  background: linear-gradient(125deg, var(--wb-color-alert-subtle), var(--wb-color-info-primary-subtler));
}
.pt-role-summary div {
  padding: var(--wb-spacing-component-xl);
  flex: 0 1 340px;
}
.pt-role-summary h3,
.pt-role-summary p {
  margin: 0 0 var(--wb-spacing-component-md);
}
.pt-role-summary p[role] {
  margin: var(--wb-spacing-component-md) 0 0;
  min-height: 1.5em;
}
.pt-role-summary img {
  width: min(210px, 80%);
  height: 224px;
  object-fit: contain;
  object-position: bottom;
  align-self: end;
}
</style>
```
