declare var __VLS_8: {};
type __VLS_Slots = {} & {
    default?: (props: typeof __VLS_8) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        default: string;
    };
    tone: {
        type: () => "page" | "floor";
        default: string;
    };
    tabs: {
        type: () => {
            value: string;
            label: string;
        }[];
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
    moreLabel: {
        type: StringConstructor;
        default: string;
    };
    moreHref: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        default: string;
    };
    tone: {
        type: () => "page" | "floor";
        default: string;
    };
    tabs: {
        type: () => {
            value: string;
            label: string;
        }[];
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
    moreLabel: {
        type: StringConstructor;
        default: string;
    };
    moreHref: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    title: string;
    tabs: {
        value: string;
        label: string;
    }[];
    tone: "page" | "floor";
    modelValue: string;
    moreLabel: string;
    moreHref: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
