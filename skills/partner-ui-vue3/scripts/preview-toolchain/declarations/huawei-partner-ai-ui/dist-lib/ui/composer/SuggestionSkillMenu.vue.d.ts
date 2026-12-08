import type { ComposerSkillOption } from './composerTypes';
import '../foundation/dropdownMenuStyles.css';
type __VLS_Props = {
    options: ComposerSkillOption[];
    disabled: boolean;
    dragging: boolean;
    separated: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    select: (skill: ComposerSkillOption) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSelect?: ((skill: ComposerSkillOption) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
