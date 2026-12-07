export interface PortalFlowNode {
    label: string;
    /** PortalIcon name. */
    icon: string;
    /** Label drawn on the connector that leads into this node. */
    tag?: string;
}
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    nodes: {
        type: () => PortalFlowNode[];
        required: true;
    };
    ariaLabel: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    nodes: {
        type: () => PortalFlowNode[];
        required: true;
    };
    ariaLabel: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{}>, {
    ariaLabel: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
