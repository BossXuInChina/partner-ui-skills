import type { IntelligenceItem } from 'huawei-partner-ai-ui';
import type { ChatSnapshot } from '@scaffold/chat/types';

export type WorkspaceChatFilter = 'all' | 'attention' | 'reviewed';
export type WorkspaceChatStatus = Exclude<WorkspaceChatFilter, 'all'>;
export type WorkspaceChatTarget = 'home' | 'operations' | 'report';

export interface WorkspaceChatRow extends Record<string, unknown> {
  id: string;
  name: string;
  status: WorkspaceChatStatus;
  owner: string;
}

export interface WorkspaceChatData {
  rows: WorkspaceChatRow[];
  insights: IntelligenceItem[];
}

export interface WorkspaceChatSnapshot extends Readonly<Record<string, unknown>> {
  filter: WorkspaceChatFilter;
  records: readonly Readonly<Pick<WorkspaceChatRow, 'id' | 'name' | 'status' | 'owner'>>[];
}

export interface InsightExtensionPart {
  type: 'workspace-insight';
  title: string;
  items: string[];
}

export interface WorkspaceChatHistoryStorage {
  read(namespace: string): Promise<ChatSnapshot<InsightExtensionPart> | null>;
  write(namespace: string, snapshot: ChatSnapshot<InsightExtensionPart>): Promise<void>;
}

export function isInsightExtensionPart(value: unknown): value is InsightExtensionPart {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    'type' in value &&
    value.type === 'workspace-insight' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'items' in value &&
    Array.isArray(value.items) &&
    value.items.every((item: unknown) => typeof item === 'string')
  );
}
