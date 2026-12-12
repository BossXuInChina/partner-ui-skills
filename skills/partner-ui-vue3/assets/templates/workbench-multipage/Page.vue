<script setup lang="ts">
import { ref } from 'vue';
import {
  WorkbenchAlert,
  WorkbenchBreadcrumb,
  WorkbenchButton,
  WorkbenchCard,
  WorkbenchDrawer,
  WorkbenchEmptyState,
  WorkbenchFooter,
  WorkbenchInput,
  WorkbenchMetricCard,
  WorkbenchTable,
  WorkbenchTag,
  WorkbenchTopNav,
} from '@workbench/ui-vue3';
import type { MultipageWorkspaceApi } from './api';
import type { OrderStatus } from './types';
import { usePage } from './usePage';

defineOptions({ name: 'WorkbenchMultipagePage' });
const props = defineProps<{ api: MultipageWorkspaceApi }>();

const {
  state,
  navTabs,
  filteredOrders,
  pendingOrders,
  selectedOrder,
  goScreen,
  openDetail,
  closeDetail,
  decide,
} = usePage(props.api);

const approvalNote = ref('');

const columns = [
  { key: 'id', title: '申报单号', width: '160px' },
  { key: 'partnerName', title: '伙伴名称' },
  { key: 'region', title: '区域', width: '100px' },
  { key: 'amount', title: '申报金额', width: '140px' },
  { key: 'status', title: '状态', width: '110px' },
  { key: 'updatedAt', title: '更新时间', width: '160px' },
  { key: 'actions', title: '操作', width: '120px' },
];

const statusLabel: Record<OrderStatus, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已退回',
};

const statusTone: Record<OrderStatus, 'warning' | 'success' | 'error'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
};

function onTopNavChange(key: unknown) {
  if (key === 'overview' || key === 'orders' || key === 'approvals') {
    void goScreen(key);
  }
}

function onDrawerChange(open: unknown) {
  if (open === false) closeDetail();
}

async function submitDecision(status: OrderStatus) {
  if (!selectedOrder.value) return;
  await decide(selectedOrder.value.id, status, approvalNote.value);
  approvalNote.value = '';
}
</script>

<template>
  <div
    class="feature-page"
    :data-template-ready="state.loading ? 'false' : 'true'"
  >
    <WorkbenchTopNav
      :tabs="navTabs"
      :active-tab="state.screen"
      @update:active-tab="onTopNavChange"
    />

    <main class="feature-container mp-main">
      <WorkbenchBreadcrumb
        :items="[
          { id: 'workbench', label: '伙伴工作台' },
          {
            id: state.screen,
            label: navTabs.find((tab) => tab.value === state.screen)?.label ?? '经营总览',
          },
        ]"
      />

      <WorkbenchAlert
        v-if="state.error"
        type="error"
        :message="state.error"
        :show-close="false"
      />
      <WorkbenchAlert
        v-if="state.notice"
        type="success"
        :message="state.notice"
        :show-close="true"
        @close="state.notice = ''"
      />

      <!-- 屏 1：经营总览 -->
      <section
        v-if="state.screen === 'overview'"
        class="mp-stack"
      >
        <div class="mp-header">
          <div>
            <h1 class="mp-title">伙伴激励多页演示工作台</h1>
            <p class="mp-subtitle">
              基于 Vue 3 + Hash 路由的多屏原型，所有状态与审批变更在多页之间实时联动。
            </p>
          </div>
          <div class="mp-actions">
            <WorkbenchButton
              appearance="secondary"
              @click="goScreen('orders')"
            >
              查看全部申报单
            </WorkbenchButton>
            <WorkbenchButton
              appearance="primary"
              @click="goScreen('approvals')"
            >
              处理待审批（{{ pendingOrders.length }}）
            </WorkbenchButton>
          </div>
        </div>

        <div class="mp-metrics">
          <WorkbenchMetricCard
            v-for="metric in state.metrics"
            :key="metric.id"
            :items="[metric]"
            :footer="{ kind: 'metadata', text: metric.delta }"
          />
        </div>

        <WorkbenchCard>
          <template #header><h2 class="feature-title-m">近期申报动态</h2></template>
          <WorkbenchTable
            :columns="columns"
            :rows="state.orders"
            caption="近期申报动态"
            row-key="id"
          >
            <template #cell-status="{ row }">
              <WorkbenchTag
                variant="status-subtle"
                :status="statusTone[row.status as OrderStatus]"
                :label="statusLabel[row.status as OrderStatus]"
              />
            </template>
            <template #cell-actions="{ row }">
              <WorkbenchButton
                appearance="text"
                @click="openDetail(String(row.id))"
              >
                查看详情
              </WorkbenchButton>
            </template>
          </WorkbenchTable>
        </WorkbenchCard>
      </section>

      <!-- 屏 2：激励申报清单 -->
      <section
        v-else-if="state.screen === 'orders'"
        class="mp-stack"
      >
        <div class="mp-header">
          <div>
            <h1 class="mp-title">激励申报清单</h1>
            <p class="mp-subtitle">支持关键词检索与状态切换，点击行操作打开右侧抽屉核验。</p>
          </div>
          <div class="mp-toolbar">
            <WorkbenchInput
              v-model="state.keyword"
              placeholder="搜索单号、伙伴名称或负责人"
            />
            <WorkbenchButton
              appearance="secondary"
              @click="state.statusFilter = state.statusFilter === 'pending' ? 'all' : 'pending'"
            >
              {{ state.statusFilter === 'pending' ? '显示全部状态' : '仅看待审批' }}
            </WorkbenchButton>
          </div>
        </div>

        <WorkbenchCard>
          <WorkbenchTable
            v-if="filteredOrders.length"
            :columns="columns"
            :rows="filteredOrders"
            caption="激励申报清单"
            row-key="id"
          >
            <template #cell-status="{ row }">
              <WorkbenchTag
                variant="status-subtle"
                :status="statusTone[row.status as OrderStatus]"
                :label="statusLabel[row.status as OrderStatus]"
              />
            </template>
            <template #cell-actions="{ row }">
              <WorkbenchButton
                appearance="text"
                @click="openDetail(String(row.id))"
              >
                打开抽屉
              </WorkbenchButton>
            </template>
          </WorkbenchTable>
          <WorkbenchEmptyState
            v-else
            title="暂无符合条件的申报单"
            description="尝试清空搜索关键词或切换状态筛选。"
          />
        </WorkbenchCard>
      </section>

      <!-- 屏 3：待我审批 -->
      <section
        v-else
        class="mp-stack"
      >
        <div class="mp-header">
          <div>
            <h1 class="mp-title">待我审批（{{ pendingOrders.length }}）</h1>
            <p class="mp-subtitle">审批通过或退回后，总览指标与清单状态自动同步。</p>
          </div>
          <WorkbenchButton
            appearance="secondary"
            @click="goScreen('overview')"
          >
            返回总览
          </WorkbenchButton>
        </div>

        <WorkbenchCard>
          <WorkbenchTable
            v-if="pendingOrders.length"
            :columns="columns"
            :rows="pendingOrders"
            caption="待我审批"
            row-key="id"
          >
            <template #cell-status="{ row }">
              <WorkbenchTag
                variant="status-subtle"
                :status="statusTone[row.status as OrderStatus]"
                :label="statusLabel[row.status as OrderStatus]"
              />
            </template>
            <template #cell-actions="{ row }">
              <WorkbenchButton
                appearance="text"
                @click="openDetail(String(row.id))"
              >
                去审批
              </WorkbenchButton>
            </template>
          </WorkbenchTable>
          <WorkbenchEmptyState
            v-else
            title="当前没有待审批事项"
            description="所有申报单已处理完毕，可切回总览或申报清单查看结果。"
          />
        </WorkbenchCard>
      </section>
    </main>

    <WorkbenchDrawer
      :model-value="state.drawerOpen"
      :title="selectedOrder ? `${selectedOrder.id} · 申报详情` : '申报详情'"
      @update:model-value="onDrawerChange"
    >
      <div
        v-if="selectedOrder"
        class="mp-drawer-body"
      >
        <p><strong>伙伴名称：</strong>{{ selectedOrder.partnerName }}</p>
        <p><strong>归属区域：</strong>{{ selectedOrder.region }}</p>
        <p><strong>申报金额：</strong>{{ selectedOrder.amount }}</p>
        <p><strong>渠道接口人：</strong>{{ selectedOrder.owner }}</p>
        <p><strong>事项说明：</strong>{{ selectedOrder.summary }}</p>
        <div class="mp-note-field">
          <WorkbenchInput
            v-model="approvalNote"
            placeholder="输入审批备注（可选）"
          />
        </div>
        <div class="mp-actions">
          <WorkbenchButton
            appearance="primary"
            @click="submitDecision('approved')"
          >
            审批通过
          </WorkbenchButton>
          <WorkbenchButton
            appearance="secondary"
            @click="submitDecision('rejected')"
          >
            退回补正
          </WorkbenchButton>
        </div>
      </div>
    </WorkbenchDrawer>

    <WorkbenchFooter />
  </div>
</template>

<style scoped>
.mp-main {
  display: flex;
  flex-direction: column;
  gap: var(--wb-spacing-layout-section-gap);
  padding-block: var(--wb-spacing-layout-section-gap) var(--wb-spacing-layout-section-gap-large);
}
.mp-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.mp-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.mp-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--wb-color-text-primary);
}
.mp-subtitle {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--wb-color-text-secondary);
}
.mp-actions,
.mp-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.mp-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.mp-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 14px;
  color: var(--wb-color-text-primary);
}
.mp-note-field {
  margin-top: 8px;
}
</style>
