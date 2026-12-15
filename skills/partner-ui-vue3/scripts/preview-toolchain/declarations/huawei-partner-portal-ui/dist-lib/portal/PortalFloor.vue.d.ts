declare var __VLS_1: {}, __VLS_3: {}, __VLS_12: {}, __VLS_14: {};
type __VLS_Slots = {} & {
    'title-prefix'?: (props: typeof __VLS_1) => any;
} & {
    'heading-extra'?: (props: typeof __VLS_3) => any;
} & {
    default?: (props: typeof __VLS_12) => any;
} & {
    actions?: (props: typeof __VLS_14) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        default: string;
    };
    description: {
        type: StringConstructor;
        default: string;
    };
    align: {
        type: () => "start" | "center";
        default: string;
    };
    display: BooleanConstructor;
    compact: BooleanConstructor;
    tone: {
        type: () => "page" | "floor" | "transparent";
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
    more: (event: MouseEvent) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        default: string;
    };
    description: {
        type: StringConstructor;
        default: string;
    };
    align: {
        type: () => "start" | "center";
        default: string;
    };
    display: BooleanConstructor;
    compact: BooleanConstructor;
    tone: {
        type: () => "page" | "floor" | "transparent";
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
    onMore?: ((event: MouseEvent) => any) | undefined;
}>, {
    title: string;
    tabs: {
        value: string;
        label: string;
    }[];
    modelValue: string;
    align: "center" | "start";
    description: string;
    display: boolean;
    compact: boolean;
    tone: "page" | "floor" | "transparent";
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
