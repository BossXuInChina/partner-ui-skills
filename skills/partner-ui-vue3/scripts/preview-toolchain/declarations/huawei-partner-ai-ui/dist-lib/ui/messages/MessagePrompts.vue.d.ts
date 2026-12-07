import type { ChatSuggestion } from '../composer/chatSuggestions';
import '../foundation/aiTokens.css';
import '../foundation/suggestionHoverStyles.css';
import './promptStyles.css';
type __VLS_Props = {
    items: ChatSuggestion[];
    disabled?: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    select: (item: ChatSuggestion) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSelect?: ((item: ChatSuggestion) => any) | undefined;
}>, {
    disabled: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
