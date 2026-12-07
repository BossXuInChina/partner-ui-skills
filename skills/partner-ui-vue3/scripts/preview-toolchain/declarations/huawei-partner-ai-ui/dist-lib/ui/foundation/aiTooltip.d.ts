import { type Directive } from 'vue';
export type AiTooltipOptions = {
    content: string;
    placement?: 'top' | 'bottom' | 'left';
    disabled?: boolean;
    overflowOnly?: boolean;
    overflowSelector?: string;
    closeOnPointerLeave?: boolean;
    matchTriggerWidth?: boolean;
    arrowAnchorSelector?: string;
};
type Value = string | AiTooltipOptions | undefined;
export declare const vAiTooltip: Directive<HTMLElement, Value>;
export {};
