import { createApp, h } from 'vue';
import Page from './pages/portal-role-learning/Page.vue';
import { demoApi } from './pages/portal-role-learning/mocks/api';
import './styles.css';

createApp({ render: () => h(Page, { api: demoApi }) }).mount('#app');
