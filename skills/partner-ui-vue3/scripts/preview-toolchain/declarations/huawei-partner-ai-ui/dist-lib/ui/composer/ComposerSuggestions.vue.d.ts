import { type ChatSuggestion, type ChatSuggestionPill } from './chatSuggestions';
import type { ComposerSkillOption } from './composerTypes';
import '../foundation/aiTokens.css';
import '../foundation/suggestionHoverStyles.css';
import './suggestionStyles.css';
type __VLS_Props = {
    items: ChatSuggestionPill[];
    skillOptions?: ComposerSkillOption[];
    disabled?: boolean;
    scrollbarVisible?: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    select: (item: ChatSuggestion) => any;
    selectSkill: (skill: ComposerSkillOption) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSelect?: ((item: ChatSuggestion) => any) | undefined;
    onSelectSkill?: ((skill: ComposerSkillOption) => any) | undefined;
}>, {
    disabled: boolean;
    skillOptions: ComposerSkillOption[];
    scrollbarVisible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
