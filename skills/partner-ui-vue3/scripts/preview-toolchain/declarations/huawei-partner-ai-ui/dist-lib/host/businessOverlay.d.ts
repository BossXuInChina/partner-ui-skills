import { type InjectionKey, type Ref } from 'vue';
export interface BusinessOverlayContext {
    target: Ref<HTMLElement | undefined>;
    stack: Ref<symbol[]>;
}
export declare const businessOverlayKey: InjectionKey<BusinessOverlayContext>;
export declare function useBusinessRegionInert(region: Ref<HTMLElement | undefined>, blocked: () => boolean): void;
