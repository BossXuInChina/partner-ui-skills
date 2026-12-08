import { a as SkillDefinition, S as SkillCandidate, B as BrowserSkillLoadOptions, G as GithubSkillLoadOptions, d as SkillLoadJob, e as SkillLoadResult, g as SkillStorage$1, h as SkillImporter, i as SkillSummary, b as SkillImportJob, M as MemorySkillStorage } from './memory-D5-6x16B.mjs';
import { ChatCompletionMessageParam, ChatCompletionMessageToolCall, ChatCompletionTool, ChatCompletion, ChatCompletionChunk, ChatCompletionFunctionTool, ChatCompletionMessageFunctionToolCall } from 'openai/resources';

/**
 * 模型Provider基类
 */
declare abstract class BaseModelProvider {
    protected config: AIModelConfig;
    /**
     * @param config AI模型配置
     */
    constructor(config: AIModelConfig);
    /**
     * 发送聊天请求并获取响应
     * @param request 聊天请求参数
     * @returns 聊天响应
     */
    abstract chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse>;
    /**
     * 发送流式聊天请求并通过处理器处理响应
     * @param request 聊天请求参数
     * @param handler 流式响应处理器
     */
    abstract chatStream(request: ChatCompletionRequest, handler: StreamHandler): Promise<void>;
    /**
     * 更新配置
     * @param config 新的AI模型配置
     */
    updateConfig(config: AIModelConfig): void;
    /**
     * 获取当前配置
     * @returns AI模型配置
     */
    getConfig(): AIModelConfig;
    /**
     * 验证请求参数
     * @param request 聊天请求参数
     */
    protected validateRequest(request: ChatCompletionRequest): void;
}

type MaybePromise<T> = T | Promise<T>;
type AsyncStreamableResult<T> = Promise<T> | AsyncGenerator<T> | Promise<AsyncGenerator<T>>;
type MaybeStreamableResult<T> = T | AsyncStreamableResult<T>;
/**
 * 消息角色类型
 */
type MessageRole = 'system' | 'user' | 'assistant';
interface ToolCall {
    index: number;
    id: string;
    type: 'function';
    function: {
        name: string;
        arguments: string;
        result?: string;
    };
}
interface MessageMetadata {
    createdAt?: number;
    updatedAt?: number;
    id?: string;
    model?: string;
    [key: string]: any;
}
/**
 * 聊天消息接口
 */
interface ChatMessage$1 {
    role: string;
    content: string;
    reasoning_content?: string;
    metadata?: MessageMetadata;
    tool_calls?: ToolCall[];
    tool_call_id?: string;
    [key: string]: any;
    [key: symbol]: any;
}
/**
 * 聊天历史记录
 */
type ChatHistory = ChatMessage$1[];
/**
 * 聊天完成请求选项
 */
interface ChatCompletionOptions {
    model?: string;
    temperature?: number;
    top_p?: number;
    n?: number;
    stream?: boolean;
    max_tokens?: number;
    signal?: AbortSignal;
}
/**
 * 聊天完成请求参数
 */
interface ChatCompletionRequest {
    messages: ChatMessage$1[];
    options?: ChatCompletionOptions;
}
/**
 * 聊天完成响应消息
 */
interface ChatCompletionResponseMessage {
    role: MessageRole;
    content: string;
    [x: string]: unknown;
}
/**
 * 聊天完成响应选择
 */
interface ChatCompletionResponseChoice {
    index: number;
    message: ChatCompletionResponseMessage;
    finish_reason: string;
}
/**
 * 聊天完成响应使用情况
 */
interface ChatCompletionResponseUsage {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
}
/**
 * 聊天完成响应
 */
interface ChatCompletionResponse {
    id: string;
    object: string;
    created: number;
    model: string;
    choices: ChatCompletionResponseChoice[];
    usage: ChatCompletionResponseUsage;
}
/**
 * 流式聊天完成响应增量
 */
interface ChatCompletionStreamResponseDelta {
    content?: string;
    role?: MessageRole;
    [x: string]: unknown;
}
/**
 * 流式聊天完成响应选择
 */
interface ChatCompletionStreamResponseChoice {
    index: number;
    delta: ChatCompletionStreamResponseDelta;
    finish_reason: string | null;
}
/**
 * 流式聊天完成响应
 */
interface ChatCompletionStreamResponse {
    id: string;
    object: string;
    created: number;
    model: string;
    choices: ChatCompletionStreamResponseChoice[];
}
/**
 * AI模型提供商类型
 */
type AIProvider = 'openai' | 'deepseek' | 'custom';
/**
 * AI模型配置接口
 */
interface AIModelConfig {
    provider: AIProvider;
    providerImplementation?: BaseModelProvider;
    apiKey?: string;
    apiUrl?: string;
    apiVersion?: string;
    defaultModel?: string;
    defaultOptions?: ChatCompletionOptions;
}
/**
 * 错误类型
 */
declare enum ErrorType {
    NETWORK_ERROR = "network_error",
    AUTHENTICATION_ERROR = "authentication_error",
    RATE_LIMIT_ERROR = "rate_limit_error",
    SERVER_ERROR = "server_error",
    MODEL_ERROR = "model_error",
    TIMEOUT_ERROR = "timeout_error",
    UNKNOWN_ERROR = "unknown_error"
}
/**
 * AI适配器错误
 */
interface AIAdapterError {
    type: ErrorType;
    message: string;
    statusCode?: number;
    originalError?: object;
}
/**
 * 流式响应事件类型
 */
declare enum StreamEventType {
    DATA = "data",
    ERROR = "error",
    DONE = "done"
}
/**
 * 流式响应处理器
 */
interface StreamHandler {
    onData: (data: ChatCompletionStreamResponse) => void;
    onError: (error: AIAdapterError) => void;
    onDone: (finishReason?: string) => void;
}

type DeepReadonly<T> = T extends (...args: any[]) => any ? T : T extends Array<infer U> ? ReadonlyArray<DeepReadonly<U>> : T extends object ? {
    readonly [K in keyof T]: DeepReadonly<T[K]>;
} : T;
type RequestState = 'idle' | 'processing' | 'completed' | 'aborted' | 'error';
type RequestProcessingState = 'requesting' | 'completing' | string;
type ChatMessage<Metadata extends object = Record<string, unknown>, State extends object = Record<string, unknown>> = ChatCompletionMessageParam & {
    tool_calls?: Array<ChatCompletionMessageToolCall>;
    loading?: boolean;
    metadata?: Metadata;
    state?: State;
    [key: string]: any;
};
interface MessageRequestBody {
    messages: Array<ChatMessage>;
    tools?: Array<ChatCompletionTool>;
    [key: string]: any;
}
type ResponseProvider<T extends ChatCompletion | ChatCompletionChunk = ChatCompletion | ChatCompletionChunk> = (requestBody: MessageRequestBody, abortSignal: AbortSignal) => AsyncStreamableResult<T>;
interface PublicMessageState {
    requestState: RequestState;
    processingState?: RequestProcessingState;
    messages: ChatMessage[];
    isProcessing: boolean;
}
interface InternalMessageState {
    requestState: RequestState;
    processingState?: RequestProcessingState;
    messages: ChatMessage[];
}
interface MessageRuntime {
    currentTurn: ChatMessage[];
    customContext: Record<string, unknown>;
    abortController: AbortController | null;
    responseProvider: ResponseProvider;
}
interface MessageEngine {
    getState(): PublicMessageState;
    subscribe(listener: (state: PublicMessageState) => void): () => void;
    subscribe(kinds: MessageUpdateKinds, listener: (state: PublicMessageState) => void): () => void;
    sendMessage(content: string): Promise<void>;
    send(...msgs: ChatMessage[]): Promise<void>;
    abort(): Promise<void>;
    setResponseProvider(provider: ResponseProvider): void;
}
type MessageUpdateKind = 'messages' | 'requestState';
type MessageUpdateKinds = MessageUpdateKind | MessageUpdateKind[];
type MessageMutationRecipe = (draft: InternalMessageState, skipNotify: () => void) => void;
interface MutateMessageStateFn {
    /**
     * 在受控上下文中修改消息状态，并按声明的更新类型分发状态变更通知。
     *
     * 这里的“通知”语义对应 `subscribe` 订阅链路，用于驱动依赖 engine 状态快照的观察者；
     * 它并不等同于具体框架的响应式更新机制。对于 Vue 等运行时，界面更新可能同时依赖
     * 框架自身的响应式追踪与 `subscribe` 侧的状态通知，两者职责不同，不应混用。
     */
    (kinds: MessageUpdateKinds, recipe: MessageMutationRecipe): void;
}
interface MessageStateAdapter {
    initialize(initialState: InternalMessageState): void;
    getState(): PublicMessageState;
    /**
     * 创建一条适配当前运行时的消息对象。
     *
     * engine 和 core 插件里凡是“新建消息”的入口，都应统一走这个方法，
     * 以便不同平台注入各自的运行时能力。
     *
     * 例如：
     * - native/纯 TS 场景：直接返回原对象即可
     *   `createMessage(message) { return message }`
     * - Vue 场景：返回 reactive proxy，使后续对 message.content / message.state 的原地修改能够被追踪
     *   `createMessage(message) { return reactive(message) }`
     */
    createMessage<T extends ChatMessage>(message: T): T;
    mutate: MutateMessageStateFn;
    subscribe(listener: (state: PublicMessageState) => void): () => void;
    subscribe(kinds: MessageUpdateKinds, listener: (state: PublicMessageState) => void): () => void;
}
interface BasePluginContext {
    getState(): PublicMessageState;
    /**
     * 创建一条适配当前运行时的消息对象。
     *
     * 插件在运行过程中如果需要主动创建并追加消息，应统一通过此接口构造消息实例，
     * 而不是直接持有普通对象字面量。这样可以确保消息对象具备当前平台所要求的运行时能力。
     *
     * 对于采用响应式机制的平台（例如 Vue），该接口通常会返回带有响应式包装的消息实例。
     * 如果插件绕过此接口直接创建普通对象，再参与后续的状态更新或原地字段修改，
     * 可能导致消息内容、状态字段等变更无法被正确追踪。
     */
    createMessage<T extends ChatMessage>(message: T): T;
    /**
     * 在受控上下文中修改状态，并触发与 `subscribe` 对应的状态更新通知。
     *
     * 该通知机制面向 engine 的订阅接口，而不是具体框架的响应式系统本身。
     * 因此，在需要让 `subscribe` 观察者感知到变更时，应通过此接口完成状态写入。
     */
    mutate: MutateMessageStateFn;
    abortSignal: AbortSignal;
    currentTurn: ChatMessage[];
    /**
     * 当前 engine 中已注册的插件列表。
     *
     * 插件可基于该列表发现其他插件暴露的轻量协议，例如 toolPlugin 收集 provideTools。
     */
    plugins: readonly MessageEnginePlugin[];
    customContext: Record<string, unknown>;
    setRequestState: (state: RequestState, processingState?: RequestProcessingState) => void;
    setCustomContext: (data: Record<string, unknown>) => void;
}
interface BeforeRequestContext extends BasePluginContext {
    requestBody: MessageRequestBody;
}
interface AfterRequestContext extends BasePluginContext {
    currentMessage: DeepReadonly<ChatMessage>;
    lastChoice?: ChatCompletion.Choice | ChatCompletionChunk.Choice;
    /**
     * 使用 appendMessage 函数追加消息，可触发消息更新通知。
     */
    appendMessage: (message: ChatMessage | ChatMessage[]) => void;
    requestNext: () => void;
}
interface CompletionChunkContext extends BasePluginContext {
    /**
     * 当前消息，只读。需要使用 updateCurrentMessage 函数修改当前消息，才能正常触发消息更新通知。
     */
    currentMessage: DeepReadonly<ChatMessage>;
    /**
     * 使用 updateCurrentMessage 函数修改当前消息，才能正常触发消息更新通知。
     */
    updateCurrentMessage: (recipe: (message: ChatMessage) => void) => void;
    choice: ChatCompletion.Choice | ChatCompletionChunk.Choice;
    chunk: ChatCompletion | ChatCompletionChunk;
}
interface MessageEnginePlugin {
    /**
     * 插件名称。
     */
    name?: string;
    /**
     * 是否禁用插件。
     */
    disabled?: boolean | ((context: BasePluginContext) => boolean);
    /**
     * 一次对话回合（turn）开始钩子：用户消息入队后、正式发起请求之前触发。
     * 按插件注册顺序串行执行，便于做有序初始化/校验；出错则中断流程。
     */
    onTurnStart?: (context: BasePluginContext) => MaybePromise<void>;
    /**
     * 一次对话回合（turn）结束的生命周期钩子。
     * 触发时机：本轮对话完成（成功、被中止）后。
     * 执行策略：按插件注册顺序串行执行，有错误则中断流程。
     */
    onTurnEnd?: (context: BasePluginContext) => MaybePromise<void>;
    /**
     * 请求开始前的生命周期钩子。
     * 触发时机：已组装 requestBody，正式发起请求之前。
     * 执行策略：按插件注册顺序串行执行，避免并发修改 requestBody 产生冲突。
     */
    onBeforeRequest?: (context: BeforeRequestContext) => MaybePromise<void>;
    /**
     * 请求完成后的生命周期钩子。
     * 触发时机：本次请求（含流式）结束后。
     * 执行策略：并行执行（Promise.all）。
     */
    onAfterRequest?: (context: AfterRequestContext) => MaybePromise<void>;
    /**
     * 数据块处理钩子，在接收到每个响应数据块时触发。
     * 无论是流式响应（多个增量数据块）还是非流式响应（单个完整数据块），都会触发此钩子。
     */
    onCompletionChunk?: (context: CompletionChunkContext) => void;
    onError?: (context: BasePluginContext & {
        error: unknown;
    }) => void;
    onFinally?: (context: BasePluginContext) => void;
}
interface CreateMessageEngineOptions {
    initialMessages?: ChatMessage[];
    /**
     * 请求消息时，要包含的字段（白名单）。默认包含所有字段。
     * 如果 `requestMessageFieldsExclude` 存在，会先取 `requestMessageFields` 中的字段，再排除 `requestMessageFieldsExclude` 中的字段
     */
    requestMessageFields?: string[];
    /**
     * 请求消息时，要排除的字段（黑名单）。默认会排除 `state`、`metadata`、`loading` 字段（这几个字段是给UI展示用的）。
     * 如果 `requestMessageFields` 存在，会先取 `requestMessageFields` 中的字段，再排除 `requestMessageFieldsExclude` 中的字段
     */
    requestMessageFieldsExclude?: string[];
    responseProvider?: ResponseProvider;
    /**
     * 全局的数据块处理钩子，在接收到每个响应数据块时触发。
     * 注意：此钩子与插件中的 onCompletionChunk 有区别。
     * 如果传入了此参数，默认的 chunk 处理逻辑不会自动执行，需要手动调用 runDefault 来执行默认处理逻辑。
     */
    onCompletionChunk?: (context: CompletionChunkContext, runDefault: () => void) => void;
    plugins?: MessageEnginePlugin[];
}

type AssistantMessageWithState = ChatMessage<Record<string, unknown>, {
    toolCall?: Record<string, Record<string, unknown>>;
}>;
type ToolSource = {
    type: 'toolPlugin';
} | {
    type: 'toolProvider';
    pluginName?: string;
} | {
    type: 'unknown';
};
type ToolCallContext = BasePluginContext & {
    assistantMessage: AssistantMessageWithState;
    toolMessage: ChatMessage;
    /**
     * 当前工具的来源。
     */
    toolSource: ToolSource;
};
interface RuntimeTool {
    tool: ChatCompletionFunctionTool;
    handler: (toolCall: ChatCompletionMessageFunctionToolCall, context: ToolCallContext) => MaybeStreamableResult<string | Record<string, any>>;
}
type ToolProviderItem = ChatCompletionTool | RuntimeTool;
interface ToolProvider {
    provideTools: (context: BasePluginContext) => MaybePromise<ToolProviderItem[]>;
}
declare const toolPlugin: (options: MessageEnginePlugin & {
    /**
     * 获取本轮可用工具。可以返回普通 tool schema，也可以返回带执行函数的 runtime tool。
     */
    getTools: (context: BasePluginContext) => MaybePromise<ToolProviderItem[]>;
    /**
     * 在处理包含 tool_calls 的响应前调用。
     */
    beforeCallTools?: (toolCalls: ChatCompletionMessageToolCall[], context: BasePluginContext & {
        assistantMessage: AssistantMessageWithState;
    }) => Promise<void>;
    /**
     * 执行单个工具调用并返回其文本结果的函数。
     */
    callTool: (toolCall: ChatCompletionMessageToolCall, context: ToolCallContext) => MaybeStreamableResult<string | Record<string, any>>;
    /**
     * 工具调用开始时的回调函数。
     * 触发时机：工具消息已创建并追加后，调用 callTool 之前触发。
     * @param toolCall - 工具调用对象
     * @param context - 插件上下文，包含当前工具消息
     */
    onToolCallStart?: (toolCall: ChatCompletionMessageToolCall, context: ToolCallContext) => void;
    /**
     * 工具调用结束时的回调函数。
     * 触发时机：工具调用完成（成功、失败或取消）时触发。
     * @param toolCall - 工具调用对象
     * @param context - 插件上下文，包含当前工具消息、状态和错误信息
     * @param context.status - 工具调用状态：'success' | 'failed' | 'cancelled'
     * @param context.error - 当状态为 'failed' 或 'cancelled' 时，可能包含错误信息
     */
    onToolCallEnd?: (toolCall: ChatCompletionMessageToolCall, context: ToolCallContext & {
        status: "success" | "failed" | "cancelled";
        error?: Error;
    }) => void;
    /**
     * 当请求被中止时用于工具调用取消的消息内容。
     */
    toolCallCancelledContent?: string;
    /**
     * 当工具调用执行失败（抛错或拒绝）时使用的消息内容。
     */
    toolCallFailedContent?: string;
    /**
     * 是否在请求前自动补充缺失的 tool 消息。
     * 当 assistant 响应了 tool_calls 但未追加对应的 tool 消息时，
     * 插件将自动补充"工具调用已取消"的 tool 消息。默认：false。
     */
    autoFillMissingToolMessages?: boolean;
}) => MessageEnginePlugin;

type ManualSkillSelection = {
    mode: 'manual';
    /**
     * Inline skill definitions.
     */
    skills: SkillDefinition[];
    skillNames?: never;
} | {
    mode: 'manual';
    /**
     * Final skill names to resolve via getSkillByName.
     */
    skillNames: string[];
    skills?: never;
};
interface AutoSkillSelection {
    mode: 'auto';
    /**
     * User-preferred skill names as an automatic selection preference.
     * These are not final selected skills; the selector still decides the final skill set.
     */
    preferredSkillNames?: string[];
    /**
     * Maximum number of skills the selector may enable.
     */
    maxSelectedSkills?: number;
}
interface NoSkillSelection {
    mode: 'none';
}
type SkillSelection = ManualSkillSelection | AutoSkillSelection | NoSkillSelection;
type SkillSelectionStatus = {
    mode: 'manual' | 'none';
    phase: 'ready';
} | {
    mode: 'auto';
    phase: 'selecting';
    candidates: SkillCandidate[];
    preferredSkillNames?: string[];
} | {
    mode: 'auto';
    phase: 'ready';
    candidates: SkillCandidate[];
    preferredSkillNames?: string[];
};
/**
 * Current request skill context.
 *
 * This context is written to customContext.__tiny_robot_skill so hooks and callbacks
 * can read the same request-level skill state.
 */
interface SkillRequestContext {
    /**
     * Successfully enabled full skill definitions.
     */
    skills: SkillDefinition[];
    /**
     * Successfully enabled skill names.
     */
    skillNames: string[];
    /**
     * Skill names requested by manual selection or auto select_skills.
     */
    requestedSkillNames: string[];
    /**
     * Requested skill names that could not be resolved into enabled skills.
     */
    unresolvedSkillNames: string[];
    /**
     * Instructions generated for the current skill selection state.
     */
    instructions: string[];
    runtimeTools: RuntimeTool[];
    selection: SkillSelectionStatus;
}
interface SkillResolver {
    /**
     * Resolve full definition by name.
     */
    getSkillByName(name: string, context: BasePluginContext): MaybePromise<SkillDefinition | undefined>;
}
interface SkillCandidateProvider {
    /**
     * Returns candidate summaries for automatic selection.
     */
    getSkillCandidates(context: BasePluginContext): MaybePromise<SkillCandidate[]>;
}
type ResolverRequiredSelection = AutoSkillSelection | Extract<ManualSkillSelection, {
    skillNames: string[];
}>;
type RequireResolver<T extends SkillSelection> = Extract<T, ResolverRequiredSelection> extends never ? Partial<SkillResolver> : SkillResolver;
type RequireCandidateProvider<T extends SkillSelection> = Extract<T, AutoSkillSelection> extends never ? Partial<SkillCandidateProvider> : SkillCandidateProvider;
interface SkillPluginHooks extends MessageEnginePlugin {
    /**
     * Called immediately after new skill instructions are resolved and stored in the skill context.
     */
    onInstructionsResolved?: (skillContext: SkillRequestContext, context: BasePluginContext) => MaybePromise<void>;
    /**
     * Called after skills are resolved into their full definitions.
     */
    onSkillsResolved?: (skillContext: SkillRequestContext, context: BasePluginContext) => MaybePromise<void>;
    /**
     * Called when the automatic selector chooses skill names.
     */
    onSkillSelectionResolved?: (event: {
        mode: 'auto';
        candidates: SkillCandidate[];
        preferredSkillNames?: string[];
        requestedSkillNames: string[];
    }, context: BasePluginContext) => MaybePromise<void>;
}
type StaticSkillPluginOptions<S extends SkillSelection> = S extends SkillSelection ? SkillPluginHooks & RequireResolver<S> & RequireCandidateProvider<S> & {
    selection: S;
} : never;
type DynamicSkillPluginOptions<S extends SkillSelection> = SkillPluginHooks & RequireResolver<S> & RequireCandidateProvider<S> & {
    selection: (context: BasePluginContext) => MaybePromise<S>;
};
type SkillPluginOptions<S extends SkillSelection = SkillSelection> = StaticSkillPluginOptions<S> | DynamicSkillPluginOptions<S>;
/** Reads the skill context attached to a plugin lifecycle context. */
declare const getSkillRequestContext: (context: Pick<BasePluginContext, "customContext">) => SkillRequestContext | undefined;
declare const skillPlugin: <S extends SkillSelection = SkillSelection>(options: SkillPluginOptions<S>) => MessageEnginePlugin & ToolProvider;

type SkillLoadOptions = BrowserSkillLoadOptions | GithubSkillLoadOptions;
declare function loadSkillWithDetails(options: SkillLoadOptions): SkillLoadJob<SkillLoadResult>;
declare function loadSkill(options: SkillLoadOptions): SkillLoadJob;

interface IndexedDBSkillStorageOptions {
    /**
     * IndexedDB database name. Tests should pass a unique name to avoid cross-test state.
     */
    databaseName: string;
}
type SkillImportOptions$1 = SkillLoadOptions;
declare class IndexedDBSkillStorage<TImportOptions = SkillImportOptions$1> implements SkillStorage$1<TImportOptions> {
    private readonly importer;
    readonly databaseName: string;
    readonly skillStoreName = "skills";
    readonly resourceStoreName = "resources";
    private dbPromise?;
    constructor(options: IndexedDBSkillStorageOptions, importer?: SkillImporter<TImportOptions>);
    private getDB;
    add(skill: SkillDefinition): Promise<SkillDefinition>;
    get(name: string): Promise<SkillDefinition | undefined>;
    has(name: string): Promise<boolean>;
    delete(name: string): Promise<boolean>;
    list(): Promise<SkillSummary[]>;
    import(options: TImportOptions): SkillImportJob;
    private getStoredSkill;
    private toSkillDefinition;
    private toSkillResource;
    private readResourceText;
    private readResourceBinary;
    private getResourceRecord;
    private deleteResourceRecords;
}
declare function createIndexedDBSkillStorage(options: IndexedDBSkillStorageOptions): IndexedDBSkillStorage<SkillLoadOptions>;

type SkillImportOptions = SkillLoadOptions;
type SkillStorage = SkillStorage$1<SkillImportOptions>;

declare const importSkill: SkillImporter<SkillLoadOptions>;
declare function createMemorySkillStorage(): MemorySkillStorage<SkillLoadOptions>;

declare const normalizeSkillPath: (path: string) => string | null;
declare const isTextSkillFilePath: (path: string) => boolean;
declare const getExtension: (path: string) => string;

export { type ToolCall as $, type AfterRequestContext as A, type BasePluginContext as B, type ChatMessage as C, type DeepReadonly as D, createMemorySkillStorage as E, getExtension as F, getSkillRequestContext as G, importSkill as H, IndexedDBSkillStorage as I, isTextSkillFilePath as J, loadSkill as K, loadSkillWithDetails as L, type MessageStateAdapter as M, normalizeSkillPath as N, skillPlugin as O, type PublicMessageState as P, toolPlugin as Q, type RequestState as R, type SkillImportOptions as S, type ToolCallContext as T, type AIModelConfig as U, type ChatCompletionRequest as V, type ChatCompletionResponse as W, type StreamHandler as X, BaseModelProvider as Y, type ChatMessage$1 as Z, type MaybePromise as _, type RequestProcessingState as a, type AsyncStreamableResult as a0, type AIAdapterError as a1, type AIProvider as a2, type ChatCompletionOptions as a3, type ChatCompletionResponseChoice as a4, type ChatCompletionResponseMessage as a5, type ChatCompletionResponseUsage as a6, type ChatCompletionStreamResponse as a7, type ChatCompletionStreamResponseChoice as a8, type ChatCompletionStreamResponseDelta as a9, type ChatHistory as aa, ErrorType as ab, type MessageMetadata as ac, type MessageRole as ad, StreamEventType as ae, type CreateMessageEngineOptions as b, type MessageEngine as c, type MessageEnginePlugin as d, type MaybeStreamableResult as e, type BeforeRequestContext as f, type CompletionChunkContext as g, type IndexedDBSkillStorageOptions as h, type InternalMessageState as i, type MessageMutationRecipe as j, type MessageRequestBody as k, type MessageRuntime as l, type MessageUpdateKind as m, type MessageUpdateKinds as n, type MutateMessageStateFn as o, type ResponseProvider as p, type RuntimeTool as q, type SkillLoadOptions as r, type SkillPluginOptions as s, type SkillRequestContext as t, type SkillSelection as u, type SkillStorage as v, type ToolProvider as w, type ToolProviderItem as x, type ToolSource as y, createIndexedDBSkillStorage as z };
