<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import {
  WorkbenchBreadcrumb,
  WorkbenchButton,
  WorkbenchButtonRadioGroup,
  WorkbenchTable,
  WorkbenchTag,
  type TableRow,
} from '@workbench/ui-vue3';
import WorkbenchHostShell from '@scaffold/host/WorkbenchHostShell.vue';
import MessagesHost from '@scaffold/feedback/MessagesHost.vue';
import type { WorkspaceChatApi } from './api';
import type { WorkspaceChatHistoryStorage } from './types';
import { text, welcome, pills, prompts } from './locale';
import { usePage } from './usePage';

defineOptions({ name: 'AiWorkspaceChatPage' });
const props = withDefaults(
  defineProps<{
    api: WorkspaceChatApi;
    historyNamespace: string;
    storage?: WorkspaceChatHistoryStorage;
    persistHistory?: boolean;
    shell?: 'standalone' | 'host';
  }>(),
  { shell: 'standalone', storage: undefined },
);

const AssistantHostLayout = defineAsyncComponent(() =>
  import('huawei-partner-ai-ui').then((module) => module.AssistantHostLayout),
);
const WorkspaceSmartCard = defineAsyncComponent(() =>
  import('huawei-partner-ai-ui').then((module) => module.WorkspaceSmartCard),
);
const ChatPanel = defineAsyncComponent(() =>
  import('huawei-partner-ai-ui').then((module) => module.ChatPanel),
);
const AssistantCloseButton = defineAsyncComponent(() =>
  import('@scaffold/ai/AssistantCloseButton.vue').then((module) => module.default),
);
const page = usePage(props.api, props);
const {
  activeTab,
  ai,
  actionError,
  chatError,
  feedback,
  filter,
  insights,
  loadError,
  loading,
  ready,
  rendererError,
  renderers,
  rows,
  selected,
  session,
  submitting,
} = page;
const { messages, processing, aborted } = session;

function rowActions(row: TableRow) {
  return [
    { id: 'ask', label: text.ask, disabled: processing.value },
    { id: 'review', label: text.review, disabled: row.status === 'reviewed' || submitting.value },
  ];
}
function onRowAction({ rowKey, action }: { rowKey: string | number; action: { id: string } }) {
  if (typeof rowKey !== 'string') return;
  if (action.id === 'ask') void page.send(text.recordQuery, undefined, rowKey);
  if (action.id === 'review') void page.review(rowKey);
}
</script>

<template>
  <component
    :is="shell === 'standalone' ? WorkbenchHostShell : 'div'"
    v-bind="
      shell === 'standalone' ? { wide: true, tabs: text.tabs, sites: text.sites, activeTab } : {}
    "
    v-on="shell === 'standalone' ? { 'update:active-tab': page.navigateTab } : {}"
  >
    <div
      class="feature-page"
      :data-template-ready="ready && !loading ? 'true' : 'false'"
    >
      <AssistantHostLayout
        v-model:window-mode="ai.mode"
        v-model:fullscreen="ai.full"
        :open="ai.open"
        sidebar-behavior="push"
        flow
      >
        <section class="feature-container feature-stack workspace-chat-main">
          <WorkbenchBreadcrumb
            :items="text.crumbs"
            @navigate="page.breadcrumb"
          />
          <header class="feature-row feature-between">
            <div class="feature-stack workspace-chat-heading">
              <h1 class="feature-title-xl">{{ text.title }}</h1>
              <p class="feature-text feature-muted">{{ text.description }}</p>
            </div>
            <WorkbenchButton
              v-if="!ai.open"
              @click="ai.open = true"
            >
              {{ text.assistant }}
            </WorkbenchButton>
          </header>
          <div class="partner-ai">
            <WorkspaceSmartCard
              :title="text.insights"
              :items="insights"
              variant="outlined"
              @navigate="page.onNavigate"
              @activate="page.send(text.summaryQuery)"
            />
          </div>
          <section
            class="feature-surface feature-stack"
            :aria-busy="loading"
          >
            <div class="feature-row feature-between">
              <h2 class="feature-title-m">{{ text.records }}（{{ rows.length }}）</h2>
              <WorkbenchButtonRadioGroup
                :model-value="filter"
                :items="text.filters"
                v-bind="{ ariaLabel: text.filter }"
                @update:model-value="page.setFilter"
              />
            </div>
            <div class="feature-row">
              <p
                class="feature-text-s"
                role="status"
              >
                {{ text.selected }} {{ selected.length }}
              </p>
              <WorkbenchButton
                :disabled="loading || loadError || processing || !selected.length"
                @click="page.send(text.askSelected)"
                >{{ text.askSelected }}</WorkbenchButton
              >
            </div>
            <WorkbenchTable
              :caption="text.records"
              :columns="text.columns"
              :rows="rows"
              row-key="id"
              :loading="loading"
              :error-message="loadError ? text.loadError : ''"
              :empty-kind="filter === 'all' ? 'initial' : 'filtered'"
              :row-actions="rowActions"
              :selected-row-keys="selected"
              selectable
              @update:selected-row-keys="page.setSelected"
              @row-action="onRowAction"
              @retry="page.load"
            >
              <template #cell-status="{ row }">
                <WorkbenchTag
                  :label="
                    row.status === 'reviewed' ? text.statuses.reviewed : text.statuses.attention
                  "
                  :status="row.status === 'reviewed' ? 'success' : 'warning'"
                  variant="status-subtle"
                  size="small"
                />
              </template>
            </WorkbenchTable>
            <p
              v-if="actionError"
              role="alert"
            >
              {{ text.actionError }}
              <WorkbenchButton
                :disabled="submitting || loading"
                @click="page.retryAction"
              >
                {{ text.retry }}
              </WorkbenchButton>
            </p>
          </section>
        </section>
        <template
          #assistant="{
            windowMode,
            fullscreen,
            toggleFullscreen,
            switchMode,
            dragStart,
            dragKeydown,
          }"
        >
          <div
            class="partner-ai assistant-frame"
            data-ai-component="ChatPanel"
          >
            <p
              v-if="rendererError"
              role="alert"
            >
              {{ text.renderError }}
              <WorkbenchButton @click="page.registerBusinessRenderers">{{
                text.retry
              }}</WorkbenchButton>
            </p>
            <p
              v-else-if="!ready"
              role="status"
            >
              {{ text.loadingAssistant }}
            </p>
            <ChatPanel
              v-else
              :window-mode="windowMode"
              :fullscreen="fullscreen"
              :welcome-entries="welcome"
              :suggestion-pills="pills"
              :message-prompts="prompts"
              :renderers="renderers"
              :messages="messages"
              :processing="processing"
              :error="chatError"
              :aborted="aborted"
              @send="page.send"
              @abort="session.abort"
              @retry="page.retryChat"
              @new-conversation="page.resetChat"
              @fullscreen-change="toggleFullscreen"
              @window-mode-change="switchMode"
              @window-drag-start="dragStart"
              @window-drag-keydown="dragKeydown"
            >
              <template #toolbar-end><AssistantCloseButton @click="ai.open = false" /></template>
            </ChatPanel>
          </div>
        </template>
      </AssistantHostLayout>
      <MessagesHost :messages="feedback" />
    </div>
  </component>
</template>

<style scoped>
.workspace-chat-main {
  padding-block: var(--wb-spacing-component-lg) var(--wb-spacing-layout-section-gap-large);
}
.workspace-chat-heading {
  --feature-gap: var(--wb-spacing-component-xs);
}
.assistant-frame {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
</style>
