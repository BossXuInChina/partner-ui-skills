import { type InjectionKey } from 'vue';
export declare const deliveryPreviewKey: InjectionKey<boolean>;
export declare function useDeliveryMode(): "phase-1" | "phase-2" | "full";
