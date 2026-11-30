<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import {
  PortalAlert,
  PortalButton,
  PortalFloor,
  PortalSiteLayout,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';
import type { PortalRoleLearningApi } from './api';
import type { LearningCourse, LearningLevel } from './types';
import { usePage } from './usePage';

const props = defineProps<{ api: PortalRoleLearningApi }>();
const { role, level, course, view, loading, error, load, openCourse, courses } = usePage(props.api);
const tabs = [{ value: 'capability', label: '能力发展' }];
const levels: Array<{ value: LearningLevel; label: string }> = [
  { value: 'beginner', label: '入门级（HCSA）' },
  { value: 'working', label: '工作级（HCSP）' },
];
const heading = ref<HTMLElement>();

async function focusHeading() {
  await nextTick();
  heading.value?.focus();
}

function navigate(target: 'overview' | 'role') {
  view.value = target;
  void focusHeading();
}

function selectCourse(item: LearningCourse) {
  openCourse(item);
  void focusHeading();
}

onMounted(load);
</script>

<template>
  <PortalSiteLayout :tabs="tabs" active-tab="capability">
    <div class="pt-role-learning">
      <p v-if="loading" role="status">正在加载岗位学习内容</p>
      <div v-else-if="error">
        <PortalAlert type="error" :message="error" />
        <PortalButton @click="load">重试</PortalButton>
      </div>
      <p v-else-if="!role">暂无岗位学习内容。</p>
      <template v-else>
        <nav v-if="view !== 'overview'" aria-label="学习路径">
          <PortalButton appearance="text" @click="navigate('overview')">返回学习概览</PortalButton>
          <PortalButton v-if="view === 'course'" appearance="text" @click="navigate('role')">
            返回岗位学习
          </PortalButton>
        </nav>
        <h1 ref="heading" tabindex="-1">
          {{ view === 'overview' ? '岗位学习概览' : view === 'role' ? role.title + '岗位学习' : course?.title }}
        </h1>
        <PortalFloor v-if="view === 'overview'" :title="role.title">
          <p>{{ role.description }}</p>
          <PortalButton @click="navigate('role')">查看岗位学习详情</PortalButton>
        </PortalFloor>
        <PortalFloor v-else-if="view === 'role'" title="岗位课程">
          <div class="pt-course-levels" role="group" aria-label="学习级别">
            <PortalButton
              v-for="item in levels"
              :key="item.value"
              :aria-pressed="level === item.value"
              :appearance="level === item.value ? 'primary' : 'secondary'"
              @click="level = item.value"
            >{{ item.label }}</PortalButton>
          </div>
          <ul v-if="courses.length" class="pt-course-list">
            <li v-for="item in courses" :key="item.id">
              <PortalButton appearance="text" @click="selectCourse(item)">{{ item.title }}</PortalButton>
              <span>{{ item.duration }}</span>
            </li>
          </ul>
          <p v-else>这个级别暂无课程。</p>
        </PortalFloor>
        <PortalFloor v-else-if="course" title="课程详情">
          <p>{{ course.summary }}</p>
          <p>课程时长 {{ course.duration }}</p>
        </PortalFloor>
      </template>
    </div>
  </PortalSiteLayout>
</template>

<style scoped>
.pt-role-learning {
  width: min(var(--wb-layout-grid-max-width), 100% - 2 * var(--wb-layout-grid-gutter));
  margin-inline: auto;
  padding-block: var(--wb-spacing-layout-section-gap);
}
.pt-role-learning h1 { overflow-wrap: anywhere; }
.pt-course-levels,
.pt-course-list li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wb-spacing-component-md);
}
.pt-course-list { padding: 0; list-style: none; }
.pt-course-list li + li { margin-block-start: var(--wb-spacing-component-sm); }
</style>
