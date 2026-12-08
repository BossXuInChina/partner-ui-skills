export type ScreenKey = 'overview' | 'orders' | 'approvals';

export type OrderStatus = 'pending' | 'approved' | 'rejected';

export interface PartnerOrder {
  id: string;
  partnerName: string;
  region: string;
  amount: string;
  owner: string;
  status: OrderStatus;
  updatedAt: string;
  summary: string;
}

export interface WorkspaceMetric {
  id: string;
  label: string;
  value: string;
  delta: string;
}
