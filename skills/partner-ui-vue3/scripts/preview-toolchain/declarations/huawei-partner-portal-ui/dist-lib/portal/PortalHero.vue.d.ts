declare var __VLS_7: {}, __VLS_9: {};
type __VLS_Slots = {} & {
    media?: (props: typeof __VLS_7) => any;
} & {
    default?: (props: typeof __VLS_9) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    subtitle: {
        type: StringConstructor;
        default: string;
    };
    actionLabel: {
        type: StringConstructor;
        default: string;
    };
    actionHref: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    subtitle: {
        type: StringConstructor;
        default: string;
    };
    actionLabel: {
        type: StringConstructor;
        default: string;
    };
    actionHref: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{}>, {
    subtitle: string;
    actionLabel: string;
    actionHref: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
