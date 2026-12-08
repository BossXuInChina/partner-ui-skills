import { type InjectionKey, type Ref } from 'vue';
export declare const panelVisibilityKey: InjectionKey<Readonly<Ref<boolean>>>;
export declare function observePanelVisibility(root: Ref<HTMLElement | undefined>): Ref<boolean, boolean>;
