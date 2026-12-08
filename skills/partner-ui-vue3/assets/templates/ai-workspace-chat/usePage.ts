import { computed, markRaw, onMounted, onScopeDispose, reactive, ref, shallowRef } from 'vue';
import type { BubbleContentRendererMatch } from '@opentiny/tiny-robot';
import type { ChatWindowMode, WorkspaceNavigation } from 'huawei-partner-ai-ui';
import { abortable } from '@scaffold/chat/abort';
import type { ComposerRequestContext } from '@scaffold/chat/types';
import { useChatSession } from '@scaffold/chat/useChatSession';
import { useMessages } from '@scaffold/feedback/useMessages';
import { chatErrorMessage } from '@scaffold/locale/zh-CN';
import type { WorkspaceChatApi } from './api';
import { text } from './locale';
import {
  isInsightExtensionPart,
  type WorkspaceChatData,
  type WorkspaceChatFilter,
  type WorkspaceChatHistoryStorage,
  type WorkspaceChatSnapshot,
  type WorkspaceChatTarget,
} from './types';

export interface WorkspaceChatPageOptions {
  historyNamespace: string;
  storage?: WorkspaceChatHistoryStorage;
  persistHistory?: boolean;
}

function isNavigationTarget(value: unknown): value is WorkspaceChatTarget {
  return value === 'home' || value === 'operations' || value === 'report';
}

export function usePage(api: WorkspaceChatApi, options: WorkspaceChatPageOptions) {
  const { historyNamespace, storage, persistHistory } = options;
  if (!historyNamespace.trim()) throw new Error('WORKSPACE_CHAT_HISTORY_NAMESPACE_REQUIRED');
  if (persistHistory && !storage) throw new Error('WORKSPACE_CHAT_STORAGE_REQUIRED');

  const session = useChatSession(api, {
    partValidator: isInsightExtensionPart,
    storage:
      persistHistory && storage
        ? {
            read: () => storage.read(historyNamespace),
            write: (snapshot) => storage.write(historyNamespace, snapshot),
          }
        : undefined,
  });
  const feedback = useMessages();
  const ai = reactive<{ open: boolean; mode: ChatWindowMode; full: boolean }>({
    open: true,
    mode: 'sidebar',
    full: false,
  });
  const activeTab = ref<WorkspaceChatTarget>('operations');
  const filter = ref<WorkspaceChatFilter>('all');
  const selected = ref<string[]>([]);
  const data = shallowRef<WorkspaceChatData>({ rows: [], insights: [] });
  const rows = computed(() => data.value.rows);
  const insights = computed(() => data.value.insights);
  const loading = ref(false);
  const loadError = ref(false);
  const submitting = ref(false);
  const actionError = ref(false);
  const rendererError = ref(false);
  const renderers = shallowRef<BubbleContentRendererMatch[]>([]);
  const ready = ref(false);
  let disposed = false;
  let registering = false;
  let currentLoad: { filter: WorkspaceChatFilter; controller: AbortController } | undefined;
  let currentAction: AbortController | undefined;
  let failedAction: { recordId: string; idempotencyKey: string } | undefined;

  async function load() {
    if (disposed || currentLoad?.filter === filter.value) return;
    currentLoad?.controller.abort();
    const operation = { filter: filter.value, controller: new AbortController() };
    const { signal } = operation.controller;
    currentLoad = operation;
    loading.value = true;
    loadError.value = false;
    try {
      const result = await abortable(api.load({ filter: operation.filter }, signal), signal);
      if (currentLoad !== operation || signal.aborted) return;
      data.value = result;
      setSelected(selected.value);
    } catch {
      if (currentLoad === operation && !signal.aborted) loadError.value = true;
    } finally {
      if (currentLoad === operation) {
        currentLoad = undefined;
        loading.value = false;
      }
    }
  }

  function setFilter(value: unknown) {
    if (
      (value !== 'all' && value !== 'attention' && value !== 'reviewed') ||
      value === filter.value
    )
      return;
    filter.value = value;
    selected.value = [];
    void load();
  }

  function setSelected(keys: (string | number)[]) {
    const visible = new Set(rows.value.map((row) => row.id));
    selected.value = [...new Set(keys)].filter(
      (key): key is string => typeof key === 'string' && visible.has(key),
    );
  }

  async function send(query: string, context?: ComposerRequestContext, rowId?: string) {
    if (disposed || !query.trim() || session.processing.value) return;
    const keys = rowId ? [rowId] : selected.value;
    const businessSnapshot: WorkspaceChatSnapshot = {
      filter: filter.value,
      records:
        loading.value || loadError.value
          ? []
          : rows.value
              .filter((row) => !keys.length || keys.includes(row.id))
              .map(({ id, name, status, owner }) => ({ id, name, status, owner })),
    };
    ai.open = true;
    await session.send(query, context, { businessSnapshot });
    if (persistHistory) await session.persist();
  }

  async function retryChat() {
    if (!session.canRetry.value || (!session.error.value && !session.aborted.value)) return;
    await session.retry();
    if (persistHistory) await session.persist();
  }

  async function resetChat() {
    await session.reset();
    if (persistHistory) await session.persist();
  }

  async function review(recordId: string, retry = false) {
    if (disposed || currentAction || loading.value) return;
    const operation =
      retry && failedAction
        ? failedAction
        : { recordId, idempotencyKey: globalThis.crypto.randomUUID() };
    const controller = new AbortController();
    currentAction = controller;
    submitting.value = true;
    actionError.value = false;
    try {
      const row = await abortable(
        api.executeAction(
          { action: 'mark-reviewed', recordId: operation.recordId },
          { signal: controller.signal, idempotencyKey: operation.idempotencyKey },
        ),
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (row.id !== operation.recordId) throw new Error('WORKSPACE_CHAT_ACTION_ID_MISMATCH');
      failedAction = undefined;
      // A concurrent load may already carry older data. Refresh after acknowledgement.
      currentLoad?.controller.abort();
      currentLoad = undefined;
      await load();
    } catch {
      if (!controller.signal.aborted) {
        failedAction = operation;
        actionError.value = true;
      }
    } finally {
      if (currentAction === controller) {
        currentAction = undefined;
        submitting.value = false;
      }
    }
  }

  function retryAction() {
    if (failedAction) return review(failedAction.recordId, true);
  }

  async function navigate(target: unknown, params?: Readonly<Record<string, string>>) {
    try {
      if (!isNavigationTarget(target)) throw new Error('WORKSPACE_CHAT_UNKNOWN_TARGET');
      await api.navigate(target, params);
    } catch {
      if (!disposed) feedback.show({ message: text.navigationError, type: 'warning' });
    }
  }

  function navigateTab(value: unknown) {
    if (value !== 'home' && value !== 'operations') return;
    activeTab.value = value;
    void navigate(value);
  }

  function breadcrumb(_item: unknown, event?: unknown) {
    if (event instanceof Event) event.preventDefault();
    void navigate('home');
  }

  async function registerBusinessRenderers() {
    if (disposed || registering || ready.value) return;
    registering = true;
    rendererError.value = false;
    try {
      const [{ createBusinessRenderers }, { default: BusinessInsightRenderer }] = await Promise.all(
        [import('@scaffold/ai/renderers'), import('./BusinessInsightRenderer.vue')],
      );
      if (disposed) return;
      renderers.value = [
        ...createBusinessRenderers({
          targets: { report: (params) => void navigate('report', params) },
          openAgreement: () => feedback.show({ message: text.navigationError, type: 'warning' }),
          unknownTarget: () => feedback.show({ message: text.navigationError, type: 'warning' }),
        }),
        {
          find: (_message, part) => isInsightExtensionPart(part),
          renderer: markRaw(BusinessInsightRenderer),
          priority: -40,
        },
      ];
      ready.value = true;
    } catch {
      if (!disposed) rendererError.value = true;
    } finally {
      registering = false;
    }
  }

  onMounted(() => {
    void load();
    void registerBusinessRenderers();
    if (persistHistory) void session.restore();
  });
  onScopeDispose(() => {
    disposed = true;
    currentLoad?.controller.abort();
    currentAction?.abort();
    currentLoad = undefined;
    currentAction = undefined;
  });

  return {
    activeTab,
    actionError,
    ai,
    feedback,
    filter,
    insights,
    load,
    loadError,
    loading,
    rows,
    ready,
    rendererError,
    renderers,
    selected,
    session,
    submitting,
    breadcrumb,
    navigateTab,
    registerBusinessRenderers,
    resetChat,
    retryAction,
    retryChat,
    review,
    send,
    setFilter,
    setSelected,
    onNavigate: ({ target, params }: WorkspaceNavigation) => void navigate(target, params),
    chatError: computed(() => (session.error.value ? chatErrorMessage(session.error.value) : '')),
  };
}
