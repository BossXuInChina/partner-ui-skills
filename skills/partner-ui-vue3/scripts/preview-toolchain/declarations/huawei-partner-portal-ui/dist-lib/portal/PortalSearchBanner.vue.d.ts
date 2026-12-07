declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    highlight: {
        type: StringConstructor;
        default: string;
    };
    placeholder: {
        type: StringConstructor;
        default: string;
    };
    keywords: {
        type: () => string[];
        default: () => never[];
    };
    keywordsLabel: {
        type: StringConstructor;
        default: string;
    };
    image: {
        type: StringConstructor;
        default: string;
    };
    entries: {
        type: () => {
            label: string;
            href?: string;
        }[];
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    highlight: {
        type: StringConstructor;
        default: string;
    };
    placeholder: {
        type: StringConstructor;
        default: string;
    };
    keywords: {
        type: () => string[];
        default: () => never[];
    };
    keywordsLabel: {
        type: StringConstructor;
        default: string;
    };
    image: {
        type: StringConstructor;
        default: string;
    };
    entries: {
        type: () => {
            label: string;
            href?: string;
        }[];
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    image: string;
    entries: {
        label: string;
        href?: string;
    }[];
    modelValue: string;
    highlight: string;
    placeholder: string;
    keywords: string[];
    keywordsLabel: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
