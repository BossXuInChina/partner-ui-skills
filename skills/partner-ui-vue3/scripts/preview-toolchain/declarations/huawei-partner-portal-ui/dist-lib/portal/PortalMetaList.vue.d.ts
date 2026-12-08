import type { PortalMetaItem } from './types';
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    items: {
        type: () => PortalMetaItem[];
        default: () => never[];
    };
    inverse: {
        type: BooleanConstructor;
        default: boolean;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    items: {
        type: () => PortalMetaItem[];
        default: () => never[];
    };
    inverse: {
        type: BooleanConstructor;
        default: boolean;
    };
}>> & Readonly<{}>, {
    items: PortalMetaItem[];
    inverse: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
