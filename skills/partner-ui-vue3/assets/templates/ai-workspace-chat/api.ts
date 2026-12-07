import type { BusinessActionContext, ChatTransport } from '@scaffold/chat/types';
import type {
  InsightExtensionPart,
  WorkspaceChatData,
  WorkspaceChatFilter,
  WorkspaceChatRow,
  WorkspaceChatTarget,
} from './types';

/** Assumed API contract. The host validates responses and supplies transport, auth and permissions. */
export interface WorkspaceChatApi extends ChatTransport<InsightExtensionPart> {
  load(input: { filter: WorkspaceChatFilter }, signal: AbortSignal): Promise<WorkspaceChatData>;
  navigate(
    target: WorkspaceChatTarget,
    params?: Readonly<Record<string, string>>,
  ): void | Promise<void>;
  executeAction(
    input: { action: 'mark-reviewed'; recordId: string },
    context: BusinessActionContext,
  ): Promise<WorkspaceChatRow>;
}
