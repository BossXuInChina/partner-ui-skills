declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    items: {
        type: () => {
            value: string;
            label: string;
            disabled?: boolean;
        }[];
        required: true;
    };
    modelValue: {
        type: StringConstructor;
        required: true;
    };
    ariaLabel: {
        type: StringConstructor;
        default: string;
    };
    size: {
        type: () => "small" | "large";
        default: string;
    };
    align: {
        type: () => "center" | "start";
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    items: {
        type: () => {
            value: string;
            label: string;
            disabled?: boolean;
        }[];
        required: true;
    };
    modelValue: {
        type: StringConstructor;
        required: true;
    };
    ariaLabel: {
        type: StringConstructor;
        default: string;
    };
    size: {
        type: () => "small" | "large";
        default: string;
    };
    align: {
        type: () => "center" | "start";
        default: string;
    };
}>> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    ariaLabel: string;
    size: "small" | "large";
    align: "center" | "start";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
