import type { WorkspaceChatApi } from '../api';
import type { WorkspaceChatData } from '../types';

const seedRows: WorkspaceChatData['rows'] = [
  { id: 'ops-01', name: '华东区域销售机会复盘', owner: '周雨', status: 'attention' },
  { id: 'ops-02', name: '重点渠道库存检查', owner: '许明', status: 'attention' },
  { id: 'ops-03', name: '服务商月度数据核对', owner: '陈晓', status: 'reviewed' },
];

function attentionInsights(rows: WorkspaceChatData['rows']): WorkspaceChatData['insights'] {
  const count = rows.filter(({ status }) => status === 'attention').length;
  return [
    {
      id: 'follow-up',
      fragments: [
        { text: '当前有 ' },
        { text: `${count} 项`, emphasis: 'data' },
        { text: ' 经营事项待跟进' },
      ],
      action: { label: '查看经营报表', navigation: { target: 'report' } },
    },
  ];
}

export const workspaceChatSeed: WorkspaceChatData = {
  rows: seedRows,
  insights: attentionInsights(seedRows),
};

/** Explicit preview and test injection. Product routes provide their own adapter. */
export function makeWorkspaceChatMockApi(initial = workspaceChatSeed): WorkspaceChatApi {
  let rows = initial.rows.map((row) => ({ ...row }));
  return {
    async load({ filter }, signal) {
      signal.throwIfAborted();
      return {
        rows: rows.filter((row) => filter === 'all' || row.status === filter),
        insights: initial === workspaceChatSeed ? attentionInsights(rows) : initial.insights,
      };
    },
    async *stream(request, signal) {
      signal.throwIfAborted();
      yield { kind: 'progress', text: '正在核对本次分析范围。' };
      signal.throwIfAborted();
      const records = request.businessSnapshot?.records;
      const selected = Array.isArray(records)
        ? rows.filter(({ id }) =>
            records.some(
              (record: unknown) =>
                record !== null && typeof record === 'object' && 'id' in record && record.id === id,
            ),
          )
        : [];
      yield { kind: 'progress', text: `匹配到 ${selected.length} 条经营事项。` };
      signal.throwIfAborted();
      yield { kind: 'text', text: '可以先从这些经营事项入手：' };
      signal.throwIfAborted();
      yield {
        kind: 'part',
        part: {
          type: 'workspace-insight',
          title: '经营事项跟进建议',
          items: selected.length
            ? selected.map((record) => `${record.name}，请与${record.owner}确认下一步。`)
            : ['选择经营事项后，可以按记录获取跟进建议。'],
        },
      };
    },
    navigate() {},
    async executeAction({ recordId }, { signal }) {
      signal.throwIfAborted();
      const row = rows.find((record) => record.id === recordId);
      if (!row) throw new Error('WORKSPACE_CHAT_RECORD_MISSING');
      const updated = { ...row, status: 'reviewed' as const };
      rows = rows.map((record) => (record.id === recordId ? updated : record));
      return updated;
    },
  };
}
