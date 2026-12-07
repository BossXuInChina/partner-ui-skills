import { computed, reactive } from 'vue';
import type { OrderStatus, PartnerOrder, ScreenKey, WorkspaceMetric } from './types';

export interface MultipageStore {
  screen: ScreenKey;
  orders: PartnerOrder[];
  metrics: WorkspaceMetric[];
  keyword: string;
  statusFilter: 'all' | OrderStatus;
  selectedId: string | null;
  drawerOpen: boolean;
  loading: boolean;
  error: string;
  notice: string;
}

export function createMultipageStore() {
  const state = reactive<MultipageStore>({
    screen: 'overview',
    orders: [],
    metrics: [],
    keyword: '',
    statusFilter: 'all',
    selectedId: null,
    drawerOpen: false,
    loading: false,
    error: '',
    notice: '',
  });

  const filteredOrders = computed(() => {
    const q = state.keyword.trim().toLowerCase();
    return state.orders.filter((item) => {
      if (state.statusFilter !== 'all' && item.status !== state.statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.partnerName.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q)
      );
    });
  });

  const pendingOrders = computed(() => state.orders.filter((item) => item.status === 'pending'));

  const selectedOrder = computed(
    () => state.orders.find((item) => item.id === state.selectedId) ?? null,
  );

  return { state, filteredOrders, pendingOrders, selectedOrder };
}
