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
    description: {
        type: StringConstructor;
        default: string;
    };
    status: {
        type: () => PortalStatus | null;
        default: null;
    };
    meta: {
        type: () => PortalMetaItem[];
        default: () => never[];
    };
    linkLabel: {
        type: StringConstructor;
        default: string;
    };
    href: {
        type: StringConstructor;
        default: string;
    };
    overlay: {
        type: BooleanConstructor;
        default: boolean;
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
    description: {
        type: StringConstructor;
        default: string;
    };
    status: {
        type: () => PortalStatus | null;
        default: null;
    };
    meta: {
        type: () => PortalMetaItem[];
        default: () => never[];
    };
    linkLabel: {
        type: StringConstructor;
        default: string;
    };
    href: {
        type: StringConstructor;
        default: string;
    };
    overlay: {
        type: BooleanConstructor;
        default: boolean;
    };
}>> & Readonly<{}>, {
    meta: PortalMetaItem[];
    href: string;
    description: string;
    status: PortalStatus | null;
    linkLabel: string;
    overlay: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
