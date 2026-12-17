import { type PortalSiteFooterApp, type PortalSiteFooterColumn } from './PortalSiteFooter.vue';
declare var __VLS_21: {};
type __VLS_Slots = {} & {
    default?: (props: typeof __VLS_21) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    tabs: {
        type: () => {
            value: string;
            label: string;
            href?: string;
        }[];
        required: true;
    };
    compactMode: {
        type: () => "auto" | "mobile" | "desktop";
        default: string;
    };
    /** Changes when the host navigates to a different page. */
    scrollKey: {
        type: StringConstructor;
        default: string;
    };
    activeTab: {
        type: StringConstructor;
        default: string;
    };
    userState: {
        type: () => "authenticated" | "guest";
        default: string;
    };
    userMenuItems: {
        type: () => Record<string, unknown>[];
        default: () => never[];
    };
    sites: {
        type: () => Record<string, unknown>[];
        default: () => never[];
    };
    languages: {
        type: () => Record<string, unknown>[];
        default: () => never[];
    };
    /** TopNav actions; by default search, the PWP伙伴工作台 entry (signed in, when workbenchHref is set) and the account. */
    actions: {
        type: () => Record<string, unknown>[];
        default: undefined;
    };
    /** Where the PWP伙伴工作台 button goes. Empty hides the button. */
    workbenchHref: {
        type: StringConstructor;
        default: string;
    };
    footerColumns: {
        type: () => PortalSiteFooterColumn[];
        default: () => never[];
    };
    footerApps: {
        type: () => PortalSiteFooterApp[];
        default: () => never[];
    };
}>, {
    readonly viewport: HTMLElement | null | undefined;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    search: () => any;
    "select-user-action": (value: string) => any;
    navigate: (entry: unknown) => any;
    "select-language": (value: string) => any;
    "footer-action": (label: string) => any;
    login: () => any;
    register: () => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    tabs: {
        type: () => {
            value: string;
            label: string;
            href?: string;
        }[];
        required: true;
    };
    compactMode: {
        type: () => "auto" | "mobile" | "desktop";
        default: string;
    };
    /** Changes when the host navigates to a different page. */
    scrollKey: {
        type: StringConstructor;
        default: string;
    };
    activeTab: {
        type: StringConstructor;
        default: string;
    };
    userState: {
        type: () => "authenticated" | "guest";
        default: string;
    };
    userMenuItems: {
        type: () => Record<string, unknown>[];
        default: () => never[];
    };
    sites: {
        type: () => Record<string, unknown>[];
        default: () => never[];
    };
    languages: {
        type: () => Record<string, unknown>[];
        default: () => never[];
    };
    /** TopNav actions; by default search, the PWP伙伴工作台 entry (signed in, when workbenchHref is set) and the account. */
    actions: {
        type: () => Record<string, unknown>[];
        default: undefined;
    };
    /** Where the PWP伙伴工作台 button goes. Empty hides the button. */
    workbenchHref: {
        type: StringConstructor;
        default: string;
    };
    footerColumns: {
        type: () => PortalSiteFooterColumn[];
        default: () => never[];
    };
    footerApps: {
        type: () => PortalSiteFooterApp[];
        default: () => never[];
    };
}>> & Readonly<{
    onSearch?: (() => any) | undefined;
    "onSelect-user-action"?: ((value: string) => any) | undefined;
    onNavigate?: ((entry: unknown) => any) | undefined;
    "onSelect-language"?: ((value: string) => any) | undefined;
    "onFooter-action"?: ((label: string) => any) | undefined;
    onLogin?: (() => any) | undefined;
    onRegister?: (() => any) | undefined;
}>, {
    compactMode: "auto" | "mobile" | "desktop";
    scrollKey: string;
    activeTab: string;
    userState: "authenticated" | "guest";
    userMenuItems: Record<string, unknown>[];
    sites: Record<string, unknown>[];
    languages: Record<string, unknown>[];
    actions: Record<string, unknown>[];
    workbenchHref: string;
    footerColumns: PortalSiteFooterColumn[];
    footerApps: PortalSiteFooterApp[];
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
