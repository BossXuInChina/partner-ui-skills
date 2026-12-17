import { storageKey } from '../pages/workbench-multipage/storyStorage';
import { createApp, h } from 'vue';
import StoryControl from './StoryControl.vue';
import { currentUser } from '../pages/workbench-multipage/session';
import { guide } from './guide';

export function mountStory() {
  const host = document.createElement('div');
  document.body.append(host);
  if (guide.users.length) currentUser.value = guide.users[0] ?? '';
  const panel = createApp({
    render: () =>
      h(
        StoryControl,
        {
          ...guide,
          onChoose: (user: string) => {
            currentUser.value = user;
          },
        },
        {
          default: () =>
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  localStorage.removeItem(storageKey);
                  location.reload();
                },
              },
              '重置演示',
            ),
        },
      ),
  });
  panel.mount(host);
  return () => {
    panel.unmount();
    host.remove();
  };
}
