export interface PortalDateStripDay {
    value: string;
    date: string;
    weekday: string;
    count: number;
}
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    days: {
        type: () => PortalDateStripDay[];
        required: true;
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
    unit: {
        type: StringConstructor;
        default: string;
    };
    variant: {
        type: () => "default" | "schedule";
        default: string;
    };
    previousLabel: {
        type: StringConstructor;
        default: string;
    };
    nextLabel: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
    prev: () => any;
    next: () => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    days: {
        type: () => PortalDateStripDay[];
        required: true;
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
    unit: {
        type: StringConstructor;
        default: string;
    };
    variant: {
        type: () => "default" | "schedule";
        default: string;
    };
    previousLabel: {
        type: StringConstructor;
        default: string;
    };
    nextLabel: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
    onPrev?: (() => any) | undefined;
    onNext?: (() => any) | undefined;
}>, {
    modelValue: string;
    variant: "default" | "schedule";
    unit: string;
    previousLabel: string;
    nextLabel: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
