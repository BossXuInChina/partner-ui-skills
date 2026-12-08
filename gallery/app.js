import '@workbench/ui-vue3/styles.css';
import './styles/foundation.css';
import './style.css';

import { createApp } from 'vue';
import App from './App.vue';

const url = new URL(location.href);
if (!window.__PUI_STUDIO_FRAME__ && url.searchParams.get('standalone') === '1') {
  // Keep the original HTTP standalone links usable with the separate renderer.
  location.replace(new URL('./renderer.html' + url.search + url.hash, url));
} else {
  createApp(App).mount('#app');
}
