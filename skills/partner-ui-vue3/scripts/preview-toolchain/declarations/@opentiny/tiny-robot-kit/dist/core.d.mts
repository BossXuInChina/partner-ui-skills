import { M as MessageStateAdapter, R as RequestState, a as RequestProcessingState, C as ChatMessage, b as CreateMessageEngineOptions, c as MessageEngine, d as MessageEnginePlugin, e as MaybeStreamableResult } from './utils-BWFHJJd_.mjs';
export { A as AfterRequestContext, B as BasePluginContext, f as BeforeRequestContext, g as CompletionChunkContext, D as DeepReadonly, I as IndexedDBSkillStorage, h as IndexedDBSkillStorageOptions, i as InternalMessageState, j as MessageMutationRecipe, k as MessageRequestBody, l as MessageRuntime, m as MessageUpdateKind, n as MessageUpdateKinds, o as MutateMessageStateFn, P as PublicMessageState, p as ResponseProvider, q as RuntimeTool, S as SkillImportOptions, r as SkillLoadOptions, s as SkillPluginOptions, t as SkillRequestContext, u as SkillSelection, v as SkillStorage, T as ToolCallContext, w as ToolProvider, x as ToolProviderItem, y as ToolSource, z as createIndexedDBSkillStorage, E as createMemorySkillStorage, F as getExtension, G as getSkillRequestContext, H as importSkill, J as isTextSkillFilePath, K as loadSkill, L as loadSkillWithDetails, N as normalizeSkillPath, O as skillPlugin, Q as toolPlugin } from './utils-BWFHJJd_.mjs';
import { Ref, ComputedRef } from 'vue';
export { B as BrowserSkillLoadOptions, G as GithubSkillLoadOptions, M as MemorySkillStorage, S as SkillCandidate, a as SkillDefinition, b as SkillImportJob, c as SkillImportResult, d as SkillLoadJob, e as SkillLoadResult, f as SkillResourceDescriptor } from './memory-D5-6x16B.mjs';
import 'openai/resources';

declare const createNativeMessageAdapter: () => MessageStateAdapter;

interface VueMessageStateAdapter extends MessageStateAdapter {
    requestState: Ref<RequestState>;
    processingState: Ref<RequestProcessingState | undefined>;
    messages: Ref<ChatMessage[]>;
    isProcessing: ComputedRef<boolean>;
}
declare const createVueMessageAdapter: () => VueMessageStateAdapter;

declare const createMessageEngine: (adapter: MessageStateAdapter, options?: CreateMessageEngineOptions) => MessageEngine;

declare const lengthPlugin: (options?: MessageEnginePlugin & {
    continueContent?: string;
}) => MessageEnginePlugin;

declare const thinkingPlugin: (options?: MessageEnginePlugin) => MessageEnginePlugin;

declare function normalizeToAsyncGenerator<T>(result: MaybeStreamableResult<T>): AsyncGenerator<T>;
/**
 * Merge delta data from completion responses
 * Handles string concatenation, object merging, and array merging by index
 *
 * @param target - Target object to merge into
 * @param source - Source object to merge from
 * @returns Merged target object
 */
declare const combineDeltaData: (target: Record<string, any>, source: Record<string, any>) => Record<string, any>;

export { ChatMessage, CreateMessageEngineOptions, MessageEngine, MessageEnginePlugin, MessageStateAdapter, RequestProcessingState, RequestState, type VueMessageStateAdapter, combineDeltaData, createMessageEngine, createNativeMessageAdapter, createVueMessageAdapter, lengthPlugin, normalizeToAsyncGenerator, thinkingPlugin };
