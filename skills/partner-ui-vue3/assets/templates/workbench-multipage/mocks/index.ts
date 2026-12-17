import type { MultipageWorkspaceApi } from '../api';
import type { OrderStatus, PartnerOrder, WorkspaceMetric } from '../types';

const seedOrders: PartnerOrder[] = [
  {
    id: 'ORD-2026-1001',
    partnerName: '华东智联科技有限公司',
    region: '华东区',
    amount: '¥ 1,280,000',
    owner: '林远',
    status: 'pending',
    updatedAt: '2026-12-06 14:20',
    summary: 'Q4 园区网络与算力节点联合激励申报，待渠道运营复核签收凭证。',
  },
  {
    id: 'ORD-2026-1002',
    partnerName: '南华云网系统集成有限公司',
    region: '华南区',
    amount: '¥ 860,000',
    owner: '陈思琪',
    status: 'approved',
    updatedAt: '2026-12-05 18:05',
    summary: '年度金牌伙伴认证续期及专项返点核销，财务与合规已复核通过。',
  },
  {
    id: 'ORD-2026-1003',
    partnerName: '北辰数科信息服务有限公司',
    region: '华北区',
    amount: '¥ 540,000',
    owner: '周明哲',
    status: 'pending',
    updatedAt: '2026-12-07 09:40',
    summary: '政务云行业拓展专项支持申请，附客户验收单与实施里程碑记录。',
  },
  {
    id: 'ORD-2026-1004',
    partnerName: '蜀道数字生态科技有限公司',
    region: '西南区',
    amount: '¥ 420,000',
    owner: '李嘉宁',
    status: 'rejected',
    updatedAt: '2026-12-04 11:15',
    summary: '演示样机采购补贴申报，缺少最终用户签章扫描件，已退回补正。',
  },
];

export function createMultipageMockApi(): MultipageWorkspaceApi {
  const rows = seedOrders.map((item) => ({ ...item }));

  return {
    async listItems(signal) {
      signal?.throwIfAborted();
      return rows.map((item) => ({ ...item }));
    },
    async getDetail(id, signal) {
      signal?.throwIfAborted();
      const found = rows.find((item) => item.id === id);
      return found ? { ...found } : null;
    },
    async updateStatus(id, status: OrderStatus, note?: string) {
      const target = rows.find((item) => item.id === id);
      if (!target) throw new Error('ORDER_NOT_FOUND');
      target.status = status;
      target.updatedAt = '2026-12-07 17:30';
      if (note?.trim()) target.summary = `${target.summary}（审批备注：${note.trim()}）`;
      return { ...target };
    },
    async loadMetrics(signal): Promise<WorkspaceMetric[]> {
      signal?.throwIfAborted();
      const pending = rows.filter((item) => item.status === 'pending').length;
      const approved = rows.filter((item) => item.status === 'approved').length;
      return [
        { id: 'total', label: '本季申报单数', value: String(rows.length), delta: '含全部审批状态' },
        { id: 'pending', label: '待审批事项', value: String(pending), delta: '需优先处理' },
        { id: 'approved', label: '已通过核销', value: String(approved), delta: '审批已完成' },
      ];
    },
  };
}
