import { onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { MultipageWorkspaceApi } from './api';
import { createMultipageStore } from './store';
import type { OrderStatus, ScreenKey } from './types';

const screens: readonly ScreenKey[] = ['overview', 'orders', 'approvals'];

export function usePage(api: MultipageWorkspaceApi) {
  const route = useRoute();
  const router = useRouter();
  const { state, filteredOrders, pendingOrders, selectedOrder } = createMultipageStore();

  const navTabs = [
    { value: 'overview', label: '经营总览' },
    { value: 'orders', label: '激励申报清单' },
    { value: 'approvals', label: '待我审批' },
  ];

  function syncScreenFromRoute() {
    const raw = typeof route.query.screen === 'string' ? route.query.screen : 'overview';
    state.screen = screens.includes(raw as ScreenKey) ? (raw as ScreenKey) : 'overview';
  }

  async function goScreen(next: ScreenKey) {
    state.screen = next;
    await router.replace({ query: { ...route.query, screen: next } }).catch(() => {});
  }

  async function loadAll() {
    state.loading = true;
    state.error = '';
    try {
      const [orders, metrics] = await Promise.all([api.listItems(), api.loadMetrics()]);
      state.orders = orders;
      state.metrics = metrics;
    } catch (error) {
      state.error = error instanceof Error ? error.message : '加载多页演示数据失败';
    } finally {
      state.loading = false;
    }
  }

  function openDetail(id: string) {
    state.selectedId = id;
    state.drawerOpen = true;
  }

  function closeDetail() {
    state.drawerOpen = false;
  }

  async function decide(id: string, status: OrderStatus, note?: string) {
    state.error = '';
    try {
      await api.updateStatus(id, status, note);
      await loadAll();
      state.notice =
        status === 'approved' ? `已批准 ${id}（演示状态已同步到全部页面）` : `已退回 ${id}`;
      state.drawerOpen = false;
    } catch (error) {
      state.error = error instanceof Error ? error.message : '更新状态失败';
    }
  }

  watch(() => route.query.screen, syncScreenFromRoute, { immediate: true });
  onMounted(() => {
    void loadAll();
  });

  return {
    state,
    navTabs,
    filteredOrders,
    pendingOrders,
    selectedOrder,
    goScreen,
    loadAll,
    openDetail,
    closeDetail,
    decide,
  };
}
