import type { ChatMessageContentItem } from '@opentiny/tiny-robot';
import { type ChatSuggestion } from '../ui/composer/chatSuggestions';
export type IntentClarificationPart = {
    type: 'intent-clarification';
    options: readonly ChatSuggestion[];
};
export declare const intentClarificationSelect = "intent-clarification:select";
export declare function intentClarificationOptions(part?: ChatMessageContentItem): ChatSuggestion[];
