import '@workbench/ui-vue3/styles.css';
import './styles/foundation.css';
import './styles/fonts.css';
import '@workbench/ui-vue3/profiles/portal.css';
import '@opentiny/tiny-robot/dist/style.css';
import 'huawei-partner-ai-ui/styles.css';
import 'huawei-partner-portal-ui/styles.css';
import './style.css';

import { createApp } from 'vue';

const renderer = window.__PUI_STUDIO_MODE__ === 'renderer';
document.documentElement.classList.add(renderer ? 'consumer-renderer' : 'consumer-host');
const url = new URL(location.href);
if (!renderer && !window.__PUI_STUDIO_FRAME__ && url.searchParams.get('standalone') === '1') {
  // Keep the original HTTP standalone links usable with the separate renderer.
  location.replace(new URL('./renderer.html' + url.search + url.hash, url));
} else {
  const entry = renderer ? import('./renderer.js') : import('./App.vue');
  entry.then(({ default: App }) => createApp(App).mount('#app'));
}
