import './banner.css';
export interface PortalSearchEntry {
    label: string;
    href?: string;
    /** ID of a floor in this page. Entries without a destination emit select instead. */
    target?: string;
}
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
    /** Optional focal image next to the search field, independent of the backdrop. */
    illustration: {
        type: StringConstructor;
        default: string;
    };
    entries: {
        type: () => PortalSearchEntry[];
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    select: (label: string) => any;
    search: (value: string) => any;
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
    /** Optional focal image next to the search field, independent of the backdrop. */
    illustration: {
        type: StringConstructor;
        default: string;
    };
    entries: {
        type: () => PortalSearchEntry[];
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    onSelect?: ((label: string) => any) | undefined;
    onSearch?: ((value: string) => any) | undefined;
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    image: string;
    entries: PortalSearchEntry[];
    modelValue: string;
    placeholder: string;
    highlight: string;
    keywords: string[];
    keywordsLabel: string;
    illustration: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
