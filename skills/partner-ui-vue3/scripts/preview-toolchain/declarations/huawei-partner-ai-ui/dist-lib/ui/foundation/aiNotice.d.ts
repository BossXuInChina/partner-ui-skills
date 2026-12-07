export type AiNoticeType = 'error' | 'warning' | 'success' | 'neutral';
export interface AiNoticeProps {
    type?: AiNoticeType;
    message?: string;
    description?: string;
}
