import type { ChatMessageContentItem } from '@opentiny/tiny-robot';
import { type ChatSuggestion } from '../composer/chatSuggestions';
export type MessageActionPart = ChatSuggestion & {
    type: 'message-action';
};
export declare const messageActionActivate = "message-action:activate";
export declare function isMessageAction(part?: ChatMessageContentItem): part is MessageActionPart;
