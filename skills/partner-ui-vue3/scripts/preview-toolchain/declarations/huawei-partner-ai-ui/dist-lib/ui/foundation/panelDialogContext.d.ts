import type { InjectionKey, Ref } from 'vue';
export declare const panelDialogKey: InjectionKey<{
    bounds: Readonly<Ref<DOMRect | undefined>>;
    radius?: Readonly<Ref<string>>;
    descriptionId: string;
    restoreFocus: () => HTMLElement | undefined;
}>;
