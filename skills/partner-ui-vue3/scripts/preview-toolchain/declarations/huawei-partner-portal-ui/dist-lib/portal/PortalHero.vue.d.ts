import './banner.css';
export type PortalHeroVariant = 'default' | 'welcome' | 'partner' | 'panorama' | 'editorial';
declare var __VLS_1: {}, __VLS_3: {}, __VLS_13: {}, __VLS_15: {};
type __VLS_Slots = {} & {
    breadcrumb?: (props: typeof __VLS_1) => any;
} & {
    actions?: (props: typeof __VLS_3) => any;
} & {
    media?: (props: typeof __VLS_13) => any;
} & {
    default?: (props: typeof __VLS_15) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    subtitle: {
        type: StringConstructor;
        default: string;
    };
    variant: {
        type: () => PortalHeroVariant;
        default: string;
    };
    /** Full-bleed decorative background. Put meaningful artwork in the media slot. */
    image: {
        type: StringConstructor;
        default: string;
    };
    actionLabel: {
        type: StringConstructor;
        default: string;
    };
    actionHref: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    action: (event: MouseEvent) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        required: true;
    };
    subtitle: {
        type: StringConstructor;
        default: string;
    };
    variant: {
        type: () => PortalHeroVariant;
        default: string;
    };
    /** Full-bleed decorative background. Put meaningful artwork in the media slot. */
    image: {
        type: StringConstructor;
        default: string;
    };
    actionLabel: {
        type: StringConstructor;
        default: string;
    };
    actionHref: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    onAction?: ((event: MouseEvent) => any) | undefined;
}>, {
    image: string;
    variant: PortalHeroVariant;
    subtitle: string;
    actionLabel: string;
    actionHref: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
