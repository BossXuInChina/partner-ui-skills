import type { BusinessColumn } from '../business/businessTable';
import type { BusinessNavigationTarget } from '../business/businessNavigation';
import type { IntelligenceItem, IntelligenceTag } from '../business/workspaceIntelligence';
import type { ChatSuggestion } from '../ui/composer/chatSuggestions';
import type { AiNoticeType } from '../ui/foundation/aiNotice';
export type GenUiUrlValidator = (url: string) => boolean;
export interface GenUiValidationOptions {
    allowUrl?: GenUiUrlValidator;
}
export interface GenUiSummaryProps {
    text: string;
}
export interface GenUiBusinessTableProps {
    label?: string;
    rowKey?: string;
    minWidth?: number;
    fit?: boolean;
    ellipsis?: boolean;
    columns: BusinessColumn[];
    rows: Record<string, string | number | boolean | null>[];
}
export interface GenUiBusinessNavigationProps {
    title: string;
    description?: string;
    target: BusinessNavigationTarget;
}
export interface GenUiInformationSourcesProps {
    title?: string;
    links: string[];
}
export interface GenUiNoticeProps {
    type: AiNoticeType;
    message: string;
    description?: string;
}
export interface GenUiWorkspaceSmartCardProps {
    title: string;
    variant?: 'outlined' | 'embedded';
    tag?: IntelligenceTag;
    items: IntelligenceItem[];
}
export interface GenUiIntentClarificationProps {
    options: ChatSuggestion[];
}
export interface GenUiMessageActionProps {
    id: string;
    label: string;
    query?: string;
    disabled?: boolean;
}
export type ValidatedGenUiCard = {
    cardId: string;
    revision?: number;
    type: 'ai-summary';
    props: GenUiSummaryProps;
} | {
    cardId: string;
    revision?: number;
    type: 'business-table';
    props: GenUiBusinessTableProps;
} | {
    cardId: string;
    revision?: number;
    type: 'business-navigation';
    props: GenUiBusinessNavigationProps;
} | {
    cardId: string;
    revision?: number;
    type: 'information-sources';
    props: GenUiInformationSourcesProps;
} | {
    cardId: string;
    revision?: number;
    type: 'ai-notice';
    props: GenUiNoticeProps;
} | {
    cardId: string;
    revision?: number;
    type: 'workspace-smart-card';
    props: GenUiWorkspaceSmartCardProps;
} | {
    cardId: string;
    revision?: number;
    type: 'intent-clarification';
    props: GenUiIntentClarificationProps;
} | {
    cardId: string;
    revision?: number;
    type: 'message-action';
    props: GenUiMessageActionProps;
};
export interface UnknownGenUiCard {
    cardId: string;
    revision?: number;
    type: 'unknown';
    rawType: string;
    fallbackTitle: string;
    message: string;
}
export type GenUiRenderedCard = ValidatedGenUiCard | UnknownGenUiCard;
export type GenUiValidationResult = {
    status: 'valid';
    card: ValidatedGenUiCard;
} | {
    status: 'unknown';
    card: UnknownGenUiCard;
} | {
    status: 'invalid';
    cardId?: string;
    rawType?: string;
    errors: string[];
};
export interface GenUiStreamApplyResult {
    status: 'buffered' | 'applied' | 'kept-previous' | 'unknown' | 'ignored';
    cardId?: string;
    errors: string[];
    cards: GenUiRenderedCard[];
}
export declare function defaultGenUiUrlValidator(raw: string): boolean;
export declare function validateGenUiCard(input: unknown, options?: GenUiValidationOptions): GenUiValidationResult;
export declare function createGenUiStreamBuffer(options?: GenUiValidationOptions): {
    pushRawJson: (chunk: string) => GenUiStreamApplyResult;
    applyEnvelope: (envelope: unknown) => GenUiStreamApplyResult;
    getCards: () => GenUiRenderedCard[];
    getPendingBuffer: () => string;
    reset(): void;
};
