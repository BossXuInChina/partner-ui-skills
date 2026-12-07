import { type InjectionKey, type MaybeRef } from 'vue';
export type AiPreviewFeature = 'aiToggle' | 'mode' | 'voice' | 'image' | 'fullscreen' | 'bookmark' | 'historyPin' | 'skills' | 'requestRetry' | 'continuation';
export type AiPreviewVisibility = Partial<Record<AiPreviewFeature, boolean>>;
export declare const aiPreviewVisibilityKey: InjectionKey<MaybeRef<Readonly<AiPreviewVisibility>>>;
export declare function useAiPreviewVisibility(): (feature: AiPreviewFeature) => boolean;
