export interface PortalFilterRow {
    key: string;
    label: string;
    options: {
        value: string;
        label: string;
    }[];
}
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    plain: BooleanConstructor;
    rows: {
        type: () => PortalFilterRow[];
        required: true;
    };
    modelValue: {
        type: () => Record<string, string>;
        required: true;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: Record<string, string>) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    plain: BooleanConstructor;
    rows: {
        type: () => PortalFilterRow[];
        required: true;
    };
    modelValue: {
        type: () => Record<string, string>;
        required: true;
    };
}>> & Readonly<{
    "onUpdate:modelValue"?: ((value: Record<string, string>) => any) | undefined;
}>, {
    plain: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
