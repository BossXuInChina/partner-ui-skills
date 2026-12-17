# 课程推荐

能力发展 · 完整楼层 · huawei-partner-portal-ui@0.4.0

按推荐方式切换课程，打开详情并接续学习进度。

用楼层页签筛选课程，把进度或收藏绑定到课程标识，避免切换分类后沿用上一张卡片的状态。

## 预览与验收

切换课程类型，试着把一门课程加入学习计划，再切回来查看。

加入一门课程，切换分类再返回。业务页可继续上次的学习。

## CourseShelf.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { PortalFloor, PortalMediaCard, PortalButton, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ images?: string[] }>();
const group = useId();
const tracks = [
  { value: 'new', label: '入门课程' },
  { value: 'lab', label: '实践课程' },
];
const courses = [
  { id: 0, track: 'new', title: '认识智算集群', description: '算力、存储与网络的协同', length: 16 },
  { id: 1, track: 'new', title: '园区网络基础', description: '接入、汇聚与核心层', length: 21 },
  {
    id: 2,
    track: 'lab',
    title: '影像存储容量规划',
    description: '估算容量并预留增长空间',
    length: 32,
  },
  {
    id: 3,
    track: 'lab',
    title: '酒店全光接入设计',
    description: '绘制楼层与客房接入图',
    length: 25,
  },
];
const picked = ref(tracks[0].value);
const visible = computed(() => courses.filter((item) => item.track === picked.value));
const saved = ref(new Set<number>());
function toggle(id: number) {
  if (saved.value.has(id)) saved.value.delete(id);
  else saved.value.add(id);
}
</script>
<template>
  <PortalFloor
    v-model="picked"
    display
    title="推荐课程"
    :tabs="tracks"
  >
    <div class="pt-courses">
      <PortalMediaCard
        v-for="course in visible"
        :key="course.id"
        variant="display-tinted"
        class="pt-course pt-card--compact"
      >
        <template #media>
          <img
            v-if="images?.[course.id]"
            :src="images[course.id]"
            alt=""
          />
        </template>
        <template #content>
          <h3
            :id="group + course.id"
            class="pt-card-title"
          >
            {{ course.title }}
          </h3>
          <p>{{ course.description }} · {{ course.length }} 分钟</p>
        </template>
        <template #actions>
          <PortalButton
            :id="group + 'save' + course.id"
            size="small"
            appearance="secondary"
            :aria-labelledby="group + 'save' + course.id + ' ' + group + course.id"
            :aria-pressed="saved.has(course.id)"
            @click="toggle(course.id)"
          >
            {{ saved.has(course.id) ? '移出学习计划' : '加入学习计划' }}
          </PortalButton>
        </template>
      </PortalMediaCard>
    </div>
    <p
      role="status"
      class="pt-total"
    >
      学习计划中有 {{ saved.size }} 门课程
    </p>
  </PortalFloor>
</template>
<style scoped>
.pt-courses {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 242px), 1fr));
  gap: var(--wb-spacing-layout-card-gap);
  max-width: 744px;
  margin-inline: auto;
}
.pt-course {
  min-width: 0;
  grid-column: auto;
  max-width: none;
}
.pt-course img {
  width: 100%;
  aspect-ratio: 2.4;
  object-fit: cover;
  display: block;
}
.pt-total {
  text-align: center;
  color: var(--wb-color-text-secondary);
  margin: var(--wb-spacing-component-lg) 0 0;
}
</style>
```
