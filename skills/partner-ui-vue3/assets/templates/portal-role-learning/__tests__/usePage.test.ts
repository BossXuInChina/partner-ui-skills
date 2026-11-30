import { effectScope } from 'vue';
import { expect, it } from 'vitest';
import { demoApi } from '../mocks/api';
import { usePage } from '../usePage';

it('selects courses for the current level and opens one', async () => {
  const scope = effectScope();
  const page = scope.run(() => usePage(demoApi))!;
  try {
    await page.load();
    page.level.value = 'working';
    expect(page.courses.value.map((item) => item.id)).toEqual(['network-design']);
    page.openCourse(page.courses.value[0]!);
    expect(page.view.value).toBe('course');
    expect(page.course.value?.title).toBe('园区网络方案设计');
  } finally {
    scope.stop();
  }
});
