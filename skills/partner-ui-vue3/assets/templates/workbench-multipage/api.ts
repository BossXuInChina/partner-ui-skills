import type { OrderStatus, PartnerOrder, WorkspaceMetric } from './types';

export interface MultipageWorkspaceApi {
  listItems(signal?: AbortSignal): Promise<PartnerOrder[]>;
  getDetail(id: string, signal?: AbortSignal): Promise<PartnerOrder | null>;
  updateStatus(id: string, status: OrderStatus, note?: string): Promise<PartnerOrder>;
  loadMetrics(signal?: AbortSignal): Promise<WorkspaceMetric[]>;
  stream?(prompt: string): AsyncIterable<string>;
}
