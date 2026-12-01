import { computed, onScopeDispose, ref } from 'vue';
import type { PortalRoleLearningApi } from './api';
import type { LearningCourse, LearningLevel, LearningRole } from './types';

export function usePage(api: PortalRoleLearningApi) {
  const role = ref<LearningRole>();
  const level = ref<LearningLevel>('beginner');
  const course = ref<LearningCourse>();
  const view = ref<'overview' | 'role' | 'course'>('overview');
  const loading = ref(false);
  const error = ref('');
  let request: AbortController | undefined;

  async function load() {
    request?.abort();
    const current = new AbortController();
    request = current;
    loading.value = true;
    error.value = '';
    try {
      const result = await api.loadRole(current.signal);
      if (!current.signal.aborted) role.value = result ?? undefined;
    } catch {
      if (!current.signal.aborted) error.value = '加载失败，请重试。';
    } finally {
      if (request === current) loading.value = false;
    }
  }

  function openCourse(item: LearningCourse) {
    course.value = item;
    view.value = 'course';
  }

  onScopeDispose(() => request?.abort());
  return { role, level, course, view, loading, error, load, openCourse,
    courses: computed(() => role.value?.courses[level.value] ?? []) };
}
