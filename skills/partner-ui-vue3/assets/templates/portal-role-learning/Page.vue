<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  PortalAlert,
  PortalButton,
  PortalFilterChips,
  PortalFloor,
  PortalHero,
  PortalInformationCard,
  PortalSiteLayout,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';
import type { PortalRoleLearningApi } from './api';
import type { LearningCourse, LearningLevel } from './types';
import { usePage } from './usePage';

defineOptions({ name: 'PortalRoleLearningPage' });
const props = defineProps<{ api: PortalRoleLearningApi }>();
const { role, level, course, view, loading, error, load, openCourse, courses } = usePage(props.api);
// PortalSiteLayout forwards navigate only for links. Keep the host hash route.
const route = window.location.hash.split('?')[0] || '#/';
const tabs = [
  { value: 'overview', label: '学习概览', href: route + '?section=overview' },
  { value: 'role', label: '岗位学习', href: route + '?section=role' },
];
function syncSection() {
  const section = new URLSearchParams(window.location.hash.split('?')[1]).get('section');
  if (section === 'overview' || section === 'role') navigate(section);
}
function onNavigate(entry: unknown) {
  const tab = entry as { kind?: string; value?: string } | null;
  if (tab?.kind === 'tab' && (tab.value === 'overview' || tab.value === 'role')) navigate(tab.value);
}
const levels: Array<{ value: LearningLevel; label: string }> = [
  { value: 'beginner', label: '入门级' },
  { value: 'working', label: '工作级' },
];
const heading = ref<HTMLElement>();

function selectLevel(value: string) {
  const option = levels.find(item => item.value === value);
  if (option) level.value = option.value;
}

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

onMounted(() => {
  syncSection();
  window.addEventListener('hashchange', syncSection);
  void load();
});
onBeforeUnmount(() => window.removeEventListener('hashchange', syncSection));
</script>

<template>
  <PortalSiteLayout :tabs="tabs" :active-tab="view === 'overview' ? 'overview' : 'role'" @navigate="onNavigate">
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
        <div v-if="view === 'overview'" ref="heading" tabindex="-1">
          <PortalHero
            variant="editorial"
            :title="role.title + '岗位学习概览'"
            :subtitle="role.description"
            action-label="查看岗位学习详情"
            @action="navigate('role')"
          />
        </div>
        <h1 v-else ref="heading" tabindex="-1">
          {{ view === 'role' ? role.title + '岗位学习' : course?.title }}
        </h1>
        <PortalFloor v-if="view === 'overview'" title="学习路径" align="start" compact>
          <div class="pt-tracks">
            <PortalInformationCard
              v-for="track in levels"
              :key="track.value"
              variant="display-tinted"
              structure="text-action"
              :title="track.label + (track.value === 'beginner' ? ' · HCSA' : ' · HCSP')"
              :description="role.courses[track.value].map(item => item.title).join('、') || '暂无课程'"
            >
              <template #actions>
                <PortalButton appearance="text" @click="selectLevel(track.value); navigate('role')">
                  查看{{ track.label }}课程
                </PortalButton>
              </template>
            </PortalInformationCard>
          </div>
        </PortalFloor>
        <PortalFloor v-else-if="view === 'role'" title="岗位课程">
          <p>入门级对应 HCSA，工作级对应 HCSP。</p>
          <PortalFilterChips
            :model-value="level"
            :items="levels"
            v-bind="{ ariaLabel: '学习级别' }"
            @update:model-value="selectLevel"
          />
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
.pt-tracks {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: var(--wb-spacing-component-md);
}
.pt-course-list li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wb-spacing-component-md);
}
.pt-course-list { padding: 0; list-style: none; }
.pt-course-list li + li { margin-block-start: var(--wb-spacing-component-sm); }
</style>
