export interface PortalSiteFooterColumn {
    title: string;
    links: {
        label: string;
        href?: string;
    }[];
}
export interface PortalSiteFooterApp {
    name: string;
    description: string;
    href?: string;
    qrSrc?: string;
}
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    columns: {
        type: () => PortalSiteFooterColumn[];
        default: () => never[];
    };
    apps: {
        type: () => PortalSiteFooterApp[];
        default: () => never[];
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    select: (label: string) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    columns: {
        type: () => PortalSiteFooterColumn[];
        default: () => never[];
    };
    apps: {
        type: () => PortalSiteFooterApp[];
        default: () => never[];
    };
}>> & Readonly<{
    onSelect?: ((label: string) => any) | undefined;
}>, {
    columns: PortalSiteFooterColumn[];
    apps: PortalSiteFooterApp[];
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
