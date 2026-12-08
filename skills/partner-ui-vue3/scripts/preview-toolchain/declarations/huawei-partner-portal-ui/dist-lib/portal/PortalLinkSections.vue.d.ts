declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    sections: {
        type: () => {
            title: string;
            items: string[];
        }[];
        required: true;
    };
    /** Adds a trailing chevron to every link. */
    arrow: {
        type: BooleanConstructor;
        default: boolean;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    sections: {
        type: () => {
            title: string;
            items: string[];
        }[];
        required: true;
    };
    /** Adds a trailing chevron to every link. */
    arrow: {
        type: BooleanConstructor;
        default: boolean;
    };
}>> & Readonly<{}>, {
    arrow: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
