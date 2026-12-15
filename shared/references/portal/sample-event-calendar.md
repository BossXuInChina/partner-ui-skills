# 赋能日历

能力发展 · 业务片段 · huawei-partner-portal-ui@0.4.0

按日期和报名状态查看场次，选择具体活动进入详情。

日期与场次从同一个日程生成，数量为零的日期不可选。前后按钮只定位有安排的日期。

## 预览与验收

关注一场活动，再按左右方向键切换活动日。返回原日期可查看关注状态。

关注一场活动，切换日期后再返回，确认关注状态仍与原场次对应。

## EventCalendar.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { PortalDateStrip, PortalButton, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
const events = [
  {
    value: 'mon',
    date: '03.09',
    weekday: '星期一',
    topics: [{ title: '园区规划', time: '10:00–11:30', mode: '线上研讨' }],
  },
  { value: 'tue', date: '03.10', weekday: '星期二', topics: [] },
  {
    value: 'wed',
    date: '03.11',
    weekday: '星期三',
    topics: [
      { title: '存储选型', time: '09:00–10:30', mode: '课程直播' },
      { title: '交付实践', time: '14:00–16:30', mode: '现场实操' },
    ],
  },
];
const days = events.map((day) => ({ ...day, count: day.topics.length }));
const available = days.filter((day) => day.count);
const date = ref(available[0].value);
const current = computed(() => available.findIndex((day) => date.value === day.value));
const saved = ref(new Set<string>());
function move(step: number) {
  const index = (current.value + step + available.length) % available.length;
  date.value = available[index].value;
}
function toggle(title: string) {
  if (saved.value.has(title)) saved.value.delete(title);
  else saved.value.add(title);
}
</script>

<template>
  <PortalDateStrip
    v-model="date"
    :days="days"
    variant="schedule"
    previous-label="上一个活动日"
    next-label="下一个活动日"
    @prev="move(-1)"
    @next="move(1)"
  />
  <div
    v-for="topic in available[current].topics"
    :key="topic.title"
    class="pt-event"
  >
    <div>
      <strong>{{ topic.title }}</strong>
      <p>{{ topic.time }} · {{ topic.mode }}</p>
    </div>
    <PortalButton
      size="small"
      appearance="secondary"
      :aria-pressed="saved.has(topic.title)"
      @click="toggle(topic.title)"
      >{{ saved.has(topic.title) ? '取消关注' : '关注场次' }}</PortalButton
    >
  </div>
</template>

<style scoped>
.pt-event {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wb-spacing-component-md);
  justify-content: space-between;
  align-items: center;
  padding: var(--wb-spacing-component-lg);
  border-bottom: 1px solid var(--wb-color-border-separator-subtle);
}
.pt-event p {
  margin: var(--wb-spacing-component-xs) 0 0;
  color: var(--wb-color-text-secondary);
  font-size: var(--wb-font-body-s-font-size);
}
</style>
```
