export interface PortalFlowNode {
    label: string;
    /** PortalIcon name. */
    icon: string;
    /** Label drawn on the connector that leads into this node. */
    tag?: string;
}
declare var __VLS_1: {
    node: PortalFlowNode;
};
type __VLS_Slots = {} & {
    icon?: (props: typeof __VLS_1) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    nodes: {
        type: () => PortalFlowNode[];
        required: true;
    };
    ariaLabel: {
        type: StringConstructor;
        default: string;
    };
    iconSize: {
        type: () => 16 | 80;
        default: number;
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
    iconSize: {
        type: () => 16 | 80;
        default: number;
    };
}>> & Readonly<{}>, {
    ariaLabel: string;
    iconSize: 16 | 80;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
