import type { BubbleMessage, ChatMessageContentItem } from '@opentiny/tiny-robot';
import type { ComposerRequestContext } from '../composer/composerTypes';
import type { AiNoticeProps } from '../foundation/aiNotice';
export type UIMessage<Part extends ChatMessageContentItem = ChatMessageContentItem> = BubbleMessage & {
    uiParts?: Part[];
    /** New streams store the complete display sequence here; content retains transport text. */ uiPartsOrdered?: boolean;
    renderContent?: ChatMessageContentItem[];
    reasoning_content?: string;
    thinkingStatus?: 'thinking' | 'completed' | 'interrupted';
    requestContext?: ComposerRequestContext;
    /** Inline notice for this user turn. Kept outside the transport content. */
    announcement?: AiNoticeProps;
    replyError?: string;
    recovering?: boolean;
};
/** Owner-persisted snapshot when Stop freezes answer presentation after transport.
 * Parts contain JSON-cloned source prefixes and already visible blocks, never DOM/getters. */
export interface ChatDisplayStopSnapshot {
    messageId?: string;
    messageIndex: number;
    parts: ChatMessageContentItem[];
}
export declare const emptyReplyFailure = "\u672C\u6B21\u56DE\u7B54\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002";
export declare function replyFailureNotice(failure: string, hasOutput?: boolean): {
    message: string;
    description: string;
};
export declare function hasChatOutput(message: UIMessage): boolean;
export declare function resolveChatContent(message: UIMessage): ChatMessageContentItem[];
