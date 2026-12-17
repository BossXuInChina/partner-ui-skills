import { createApp } from 'vue';
import StoryControl from './StoryControl.vue';
import { currentUser } from '../pages/workbench-multipage/session';
import { guide } from './guide';

export function mountStory() {
  const host = document.createElement('div');
  document.body.append(host);
  if (guide.users.length) currentUser.value = guide.users[0] ?? '';
  const panel = createApp(StoryControl, {
    ...guide,
    onChoose: (user: string) => { currentUser.value = user; },
  });
  panel.mount(host);
  return () => { panel.unmount(); host.remove(); };
}
