export interface PortalTierItem {
    id: string;
    title: string;
    summary: string;
    tone: 'violet' | 'amber' | 'blue' | 'teal';
    sections: {
        title: string;
        items: string[];
    }[];
}
declare var __VLS_8: {
    item: PortalTierItem;
}, __VLS_11: {
    item: PortalTierItem;
    actionAttrs: {
        id: string;
        'aria-labelledby': string;
    };
};
type __VLS_Slots = {} & {
    emblem?: (props: typeof __VLS_8) => any;
} & {
    action?: (props: typeof __VLS_11) => any;
};
declare const __VLS_base: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    items: {
        type: () => PortalTierItem[];
        required: true;
    };
    actionLabel: {
        type: StringConstructor;
        default: string;
    };
    /** The current comparison target. Viewing a policy does not imply a selection. */
    currentId: {
        type: StringConstructor;
        default: string;
    };
}>, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    select: (id: string) => any;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    items: {
        type: () => PortalTierItem[];
        required: true;
    };
    actionLabel: {
        type: StringConstructor;
        default: string;
    };
    /** The current comparison target. Viewing a policy does not imply a selection. */
    currentId: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    onSelect?: ((id: string) => any) | undefined;
}>, {
    actionLabel: string;
    currentId: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
