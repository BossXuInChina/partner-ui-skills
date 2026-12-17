# 岗位学习路径

能力发展 · 业务片段 · huawei-partner-portal-ui@0.4.2

切换岗位、专业化领域和等级，查看课程与认证目标。

把岗位、专业化方向和级别分开维护。上一级变化时重置下一级。业务页的岗位选择器和学习路径页签由演示站点维护。

## 预览与验收

选择进阶课程，再换一个岗位，观察级别和课程怎样一起更新。

选择进阶，再换岗位，确认级别回到初级并展示匹配的课程。

## RoleLearning.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { PortalFloorTabs, PortalTabs, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ images?: string[] }>();
const roles = [
  { value: 'sale', label: '销售经理' },
  { value: 'engineer', label: '售前工程师' },
];
const levels = [
  { value: 'start', label: '初级' },
  { value: 'advanced', label: '进阶' },
];
const role = ref('sale');
const level = ref('start');
const course = computed(() => {
  const topics =
    role.value === 'sale' ? ['客户需求访谈', '联合方案报价'] : ['园区组网基础', '高密无线设计'];
  return topics[level.value === 'start' ? 0 : 1];
});
</script>

<template>
  <PortalFloorTabs
    v-model="role"
    :items="roles"
    aria-label="岗位"
    @update:model-value="level = 'start'"
  />
  <section class="pt-direction">
    <img
      v-if="images"
      :src="images[role === 'sale' ? 0 : 1]"
      alt=""
    />
    <div>
      <PortalTabs
        v-model="level"
        :items="levels"
        variant="segment"
        aria-label="级别"
      />
      <div role="status">
        <p>推荐课程</p>
        <h3 class="pt-card-title">{{ course }}</h3>
        <span
          >{{ role === 'sale' ? '销售与客户管理' : '数据通信' }} ·
          {{ level === 'start' ? '3 课时' : '5 课时' }}</span
        >
      </div>
    </div>
  </section>
</template>

<style scoped>
.pt-direction {
  display: flex;
  flex-wrap: wrap-reverse;
  align-items: center;
  justify-content: center;
  gap: var(--wb-spacing-component-lg);
  padding: var(--wb-spacing-component-lg) var(--wb-spacing-component-md) 0;
  margin-block-start: var(--wb-spacing-component-lg);
  border-radius: var(--wb-radius-lg);
  background: linear-gradient(120deg, var(--wb-color-info-primary-subtler), var(--wb-color-alert-subtle));
}
.pt-direction img {
  width: min(65%, 186px);
  height: 208px;
  object-fit: contain;
  object-position: bottom;
  align-self: flex-start;
}
.pt-direction > div {
  display: grid;
  justify-items: start;
  gap: var(--wb-spacing-component-lg);
  padding-block-end: var(--wb-spacing-component-lg);
}
.pt-direction p,
.pt-direction h3 {
  margin: 0 0 var(--wb-spacing-component-xs);
}
.pt-direction p,
.pt-direction span {
  font-size: var(--wb-font-body-s-font-size);
  color: var(--wb-color-text-secondary);
}
</style>
```
