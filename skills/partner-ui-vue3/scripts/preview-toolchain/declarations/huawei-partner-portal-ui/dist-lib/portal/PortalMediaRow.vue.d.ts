import type { PortalMetaItem, PortalStatus } from './types';
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    image: {
        type: StringConstructor;
        required: true;
    };
    status: {
        type: () => PortalStatus | null;
        default: null;
    };
    meta: {
        type: () => PortalMetaItem[];
        default: () => never[];
    };
    href: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    image: {
        type: StringConstructor;
        required: true;
    };
    status: {
        type: () => PortalStatus | null;
        default: null;
    };
    meta: {
        type: () => PortalMetaItem[];
        default: () => never[];
    };
    href: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{}>, {
    meta: PortalMetaItem[];
    href: string;
    status: PortalStatus | null;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
