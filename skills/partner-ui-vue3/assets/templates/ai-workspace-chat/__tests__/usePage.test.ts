import { afterEach, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import type { ChatRequest } from '@scaffold/chat/types';
import type { WorkspaceChatApi } from '../api';
import type { InsightExtensionPart, WorkspaceChatData } from '../types';
import { makeWorkspaceChatMockApi, workspaceChatSeed } from '../mocks';
import { usePage } from '../usePage';

const wrappers: ReturnType<typeof mount>[] = [];
function setup(api: WorkspaceChatApi = makeWorkspaceChatMockApi()) {
  let page!: ReturnType<typeof usePage>;
  const wrapper = mount(
    defineComponent({
      setup() {
        page = usePage(api, { historyNamespace: 'unit:workspace-chat' });
        return () => null;
      },
    }),
  );
  wrappers.push(wrapper);
  return {
    page,
    unmount: () => {
      wrappers.splice(wrappers.indexOf(wrapper), 1);
      wrapper.unmount();
    },
  };
}

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount();
});

it('deduplicates loads, aborts a stale filter and ignores its late reply', async () => {
  const mock = makeWorkspaceChatMockApi();
  const signals: AbortSignal[] = [];
  let finishStale!: (value: WorkspaceChatData) => void;
  const load = vi.fn<WorkspaceChatApi['load']>((input, signal) => {
    signals.push(signal);
    return input.filter === 'all'
      ? new Promise((resolve) => {
          finishStale = resolve;
        })
      : mock.load(input, signal);
  });
  const { page } = setup({ ...mock, load });
  await page.load();
  expect(load).toHaveBeenCalledOnce();
  page.setFilter('attention');
  await flushPromises();
  expect(signals[0]?.aborted).toBe(true);
  expect(page.rows.value).toHaveLength(2);
  finishStale(workspaceChatSeed);
  await flushPromises();
  expect(page.rows.value).toHaveLength(2);
  expect(page.insights.value).toEqual(workspaceChatSeed.insights);
});

it('keeps the user query clean and retries with the original business snapshot and idempotency key', async () => {
  const requests: ChatRequest<InsightExtensionPart>[] = [];
  const original = makeWorkspaceChatMockApi();
  const { page } = setup({
    ...original,
    async *stream(request, signal) {
      requests.push(request);
      if (requests.length === 1) throw new Error('offline');
      yield* original.stream(request, signal);
    },
  });
  await flushPromises();
  page.setSelected(['ops-01', 'missing', 'ops-01']);
  const context = { aiEnabled: true, mode: '' };
  await page.send('  怎么跟进？  ', context);
  const user = page.session.messages.value[0];
  const snapshot = { filter: 'all', records: [workspaceChatSeed.rows[0]] };
  expect(user?.content).toBe('怎么跟进？');
  expect(user?.requestContext).toEqual(context);
  expect(user).not.toHaveProperty('businessSnapshot');
  expect(requests[0]?.businessSnapshot).toEqual(snapshot);
  expect(requests[0]?.messages[0]).toEqual(user);
  page.setFilter('reviewed');
  await flushPromises();
  page.setSelected(['ops-03']);
  await page.retryChat();
  expect(requests[1]?.businessSnapshot).toEqual(snapshot);
  expect(requests[1]?.businessSnapshot).not.toBe(requests[0]?.businessSnapshot);
  expect(requests[1]?.idempotencyKey).toBe(requests[0]?.idempotencyKey);
  expect(page.session.messages.value.filter(({ role }) => role === 'user')).toHaveLength(1);
  expect(
    page.session.messages.value[1]?.uiParts?.some(({ type }) => type === 'workspace-insight'),
  ).toBe(true);
});

it('exposes explicit load and business action retry, reusing the action identity', async () => {
  const base = makeWorkspaceChatMockApi();
  const load = vi
    .fn<WorkspaceChatApi['load']>(base.load)
    .mockRejectedValueOnce(new Error('offline'));
  const executeAction = vi
    .fn<WorkspaceChatApi['executeAction']>(base.executeAction)
    .mockRejectedValueOnce(new Error('offline'));
  const { page } = setup({ ...base, load, executeAction });
  await flushPromises();
  expect(page.loadError.value).toBe(true);
  await page.load();
  expect(page.rows.value).toHaveLength(3);
  await page.review('ops-01');
  expect(page.actionError.value).toBe(true);
  expect(page.rows.value[0]?.status).toBe('attention');
  const retry = page.retryAction();
  await page.review('ops-01');
  await retry;
  expect(executeAction).toHaveBeenCalledTimes(2);
  expect(executeAction.mock.calls[0]?.[1].idempotencyKey).toBe(
    executeAction.mock.calls[1]?.[1].idempotencyKey,
  );
  expect(page.rows.value[0]?.status).toBe('reviewed');
  expect(page.insights.value[0]?.fragments[1]?.text).toBe('1 项');
});

it('aborts pending work when unmounted', async () => {
  let loadSignal: AbortSignal | undefined;
  let chatSignal: AbortSignal | undefined;
  const { page, unmount } = setup({
    ...makeWorkspaceChatMockApi(),
    load(_input, signal) {
      loadSignal = signal;
      return new Promise(() => {});
    },
    async *stream(_request, signal) {
      chatSignal = signal;
      await new Promise<void>((resolve) => signal.addEventListener('abort', () => resolve()));
      yield { kind: 'text', text: 'late' };
    },
  });
  const sending = page.send('给我建议');
  unmount();
  await sending;
  expect(loadSignal?.aborted).toBe(true);
  expect(chatSignal?.aborted).toBe(true);
  expect(page.session.messages.value[1]?.content).toBe('');
});
