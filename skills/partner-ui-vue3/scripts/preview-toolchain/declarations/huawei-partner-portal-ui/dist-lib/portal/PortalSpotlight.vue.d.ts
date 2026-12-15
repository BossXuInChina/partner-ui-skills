import type { PortalMetaItem, PortalStatus } from './types';
declare var __VLS_18: {};
type __VLS_Slots = {} & {
    'link-icon'?: (props: typeof __VLS_18) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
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
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
