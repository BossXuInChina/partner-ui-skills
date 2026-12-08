import { U as AIModelConfig, V as ChatCompletionRequest, W as ChatCompletionResponse, X as StreamHandler, Y as BaseModelProvider, Z as ChatMessage, _ as MaybePromise, $ as ToolCall, a0 as AsyncStreamableResult, u as SkillSelection, t as SkillRequestContext, y as ToolSource, x as ToolProviderItem, e as MaybeStreamableResult } from './utils-BWFHJJd_.mjs';
export { a1 as AIAdapterError, a2 as AIProvider, a3 as ChatCompletionOptions, a4 as ChatCompletionResponseChoice, a5 as ChatCompletionResponseMessage, a6 as ChatCompletionResponseUsage, a7 as ChatCompletionStreamResponse, a8 as ChatCompletionStreamResponseChoice, a9 as ChatCompletionStreamResponseDelta, aa as ChatHistory, ab as ErrorType, I as IndexedDBSkillStorage, h as IndexedDBSkillStorageOptions, ac as MessageMetadata, ad as MessageRole, S as SkillImportOptions, r as SkillLoadOptions, v as SkillStorage, ae as StreamEventType, z as createIndexedDBSkillStorage, E as createMemorySkillStorage, F as getExtension, G as getSkillRequestContext, H as importSkill, J as isTextSkillFilePath, K as loadSkill, L as loadSkillWithDetails, N as normalizeSkillPath } from './utils-BWFHJJd_.mjs';
import { a as SkillDefinition, S as SkillCandidate } from './memory-D5-6x16B.mjs';
export { B as BrowserSkillLoadOptions, G as GithubSkillLoadOptions, M as MemorySkillStorage, b as SkillImportJob, c as SkillImportResult, d as SkillLoadJob, e as SkillLoadResult, f as SkillResourceDescriptor } from './memory-D5-6x16B.mjs';
import { Ref, ComputedRef } from 'vue';
import 'openai/resources';

/**
 * AI客户端类
 * 负责根据配置选择合适的提供商并处理请求
 */

/**
 * @deprecated
 * AI客户端类
 */
declare class AIClient {
    private provider;
    private config;
    /**
     * 构造函数
     * @param config AI模型配置
     */
    constructor(config: AIModelConfig);
    /**
     * 创建提供商实例
     * @param config AI模型配置
     * @returns 提供商实例
     */
    private createProvider;
    /**
     * 发送聊天请求并获取响应
     * @param request 聊天请求参数
     * @returns 聊天响应
     */
    chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse>;
    /**
     * 发送流式聊天请求并通过处理器处理响应
     * @param request 聊天请求参数
     * @param handler 流式响应处理器
     */
    chatStream(request: ChatCompletionRequest, handler: StreamHandler): Promise<void>;
    /**
     * 获取当前配置
     * @returns AI模型配置
     */
    getConfig(): AIModelConfig;
    /**
     * 更新配置
     * @param config 新的AI模型配置
     */
    updateConfig(config: Partial<AIModelConfig>): void;
}

/**
 * OpenAI提供商
 * 用于与OpenAI API进行交互
 */

declare class OpenAIProvider extends BaseModelProvider {
    private baseURL;
    private apiKey;
    private defaultModel;
    /**
     * @param config AI模型配置
     */
    constructor(config: AIModelConfig);
    /**
     * 发送聊天请求并获取响应
     * @param request 聊天请求参数
     * @returns 聊天响应
     */
    chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse>;
    /**
     * 发送流式聊天请求并通过处理器处理响应
     * @param request 聊天请求参数
     * @param handler 流式响应处理器
     */
    chatStream(request: ChatCompletionRequest, handler: StreamHandler): Promise<void>;
    /**
     * 更新配置
     * @param config 新的AI模型配置
     */
    updateConfig(config: AIModelConfig): void;
}

interface Tool {
    type: 'function';
    function: {
        name: string;
        description?: string;
        /**
         * function 的输入参数，以 JSON Schema 对象描述
         */
        parameters?: any;
        inputSchema?: any;
    };
    [key: string]: any;
}
interface MessageRequestBody {
    messages: Partial<ChatMessage>[];
    [key: string]: any;
}
type RequestState = 'idle' | 'processing' | 'completed' | 'aborted' | 'error';
type RequestProcessingState = 'requesting' | 'completing' | string;
interface Usage {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    prompt_tokens_details?: {
        cached_tokens: number;
    };
    prompt_cache_hit_tokens?: number;
    prompt_cache_miss_tokens?: number;
}
interface Choice {
    index: number;
    message: {
        role: string;
        content?: string;
        tool_calls?: ToolCall[];
        [key: string]: any;
    };
    delta: undefined;
    logprobs: any;
    finish_reason: string | null;
}
interface DeltaChoice {
    index: number;
    message: undefined;
    delta: {
        role?: string;
        content?: string;
        tool_calls?: ToolCall[];
        [key: string]: any;
    };
    logprobs: any;
    finish_reason: string | null;
}
type CompletionChoice = Choice | DeltaChoice;
interface ChatCompletion {
    id: string;
    object: string;
    created: number;
    model: string;
    system_fingerprint: string | null;
    choices: CompletionChoice[];
    usage?: Usage;
}
type ResponseProvider<T = ChatCompletion> = (requestBody: MessageRequestBody, abortSignal: AbortSignal) => AsyncStreamableResult<T>;
interface UseMessageOptions {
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
    plugins?: UseMessagePlugin[];
    responseProvider: ResponseProvider;
    /**
     * 全局的数据块处理钩子，在接收到每个响应数据块时触发。
     * 注意：此钩子与插件中的 onCompletionChunk 有区别。
     * 如果传入了此参数，默认的 chunk 处理逻辑不会自动执行，需要手动调用 runDefault 来执行默认处理逻辑。
     */
    onCompletionChunk?: (context: BasePluginContext & {
        currentMessage: ChatMessage;
        choice: CompletionChoice;
        chunk: ChatCompletion;
    }, runDefault: () => void) => void;
}
interface UseMessageReturn {
    requestState: Ref<RequestState>;
    processingState: Ref<RequestProcessingState | undefined>;
    messages: Ref<ChatMessage[]>;
    responseProvider: Ref<UseMessageOptions['responseProvider']>;
    isProcessing: ComputedRef<boolean>;
    sendMessage: (content: string) => Promise<void>;
    send: (...msgs: ChatMessage[]) => Promise<void>;
    abortRequest: () => Promise<void>;
}
interface BasePluginContext {
    messages: ChatMessage[];
    currentTurn: ChatMessage[];
    requestState: RequestState;
    processingState?: RequestProcessingState;
    plugins: UseMessagePlugin[];
    setRequestState: (state: RequestState, processingState?: RequestProcessingState) => void;
    abortSignal: AbortSignal;
    /**
     * Custom context data that can be set by plugins
     */
    customContext: Record<string, unknown>;
    /**
     * Set custom context data. Can be used to store plugin-specific data that needs to be shared across hooks.
     */
    setCustomContext: (data: Record<string, unknown>) => void;
}
interface UseMessagePlugin {
    /**
     * 插件名称。
     */
    name?: string;
    /**
     * 是否禁用插件。useMessage 可能会内置一些默认插件，如果需要禁用，可以设置为 true。
     */
    disabled?: boolean | ((context: BasePluginContext) => boolean);
    /**
     * 一次对话回合（turn）开始钩子：用户消息入队后、正式发起请求之前触发。
     * 按插件注册顺序串行执行，便于做有序初始化/校验；出错则中断流程。
     */
    onTurnStart?: (context: BasePluginContext) => MaybePromise<void>;
    /**
     * 一次对话回合（turn）结束的生命周期钩子。
     * 触发时机：本轮对话完成（成功、被中止）后
     * 执行策略：按插件注册顺序串行执行，有错误则中断流程
     */
    onTurnEnd?: (context: BasePluginContext) => MaybePromise<void>;
    /**
     * 请求开始前的生命周期钩子。
     * 触发时机：已组装 requestBody，正式发起请求之前。
     * 执行策略：按插件注册顺序串行执行，避免并发修改 requestBody 产生冲突。
     * 用途：增补 tools、注入上下文参数、进行参数校验等。
     */
    onBeforeRequest?: (context: BasePluginContext & {
        requestBody: MessageRequestBody;
    }) => MaybePromise<void>;
    /**
     * 请求完成后的生命周期钩子（如收到 AI 响应或需要处理 tool_calls 等）。
     * 触发时机：本次请求（含流式）结束后。
     * 执行策略：并行执行（Promise.all），各插件通过 appendMessage 追加消息。
     */
    onAfterRequest?: (context: BasePluginContext & {
        currentMessage: ChatMessage;
        lastChoice?: CompletionChoice;
        appendMessage: (message: ChatMessage | ChatMessage[]) => void;
        requestNext: () => void;
    }) => MaybePromise<void>;
    /**
     * 数据块处理钩子，在接收到每个响应数据块时触发。
     * 无论是流式响应（多个增量数据块）还是非流式响应（单个完整数据块），都会触发此钩子。
     * 用途：自定义增量合并、实时 UI 效果等。
     */
    onCompletionChunk?: (context: BasePluginContext & {
        currentMessage: ChatMessage;
        choice?: CompletionChoice;
        chunk: ChatCompletion;
    }) => void;
    onError?: (context: BasePluginContext & {
        error: unknown;
    }) => void;
    onFinally?: (context: BasePluginContext) => void;
}

interface ConversationInfo {
    /** 会话ID */
    id: string;
    /** 会话标题 */
    title?: string;
    /** 创建时间 */
    createdAt: number;
    /** 更新时间 */
    updatedAt: number;
    /** 自定义元数据 */
    metadata?: Record<string, unknown>;
}
interface Conversation extends ConversationInfo {
    /**
     * Message engine instance created by useMessage.
     */
    engine: UseMessageReturn;
}
interface UseConversationOptions {
    /**
     * Base useMessage options for all conversations.
     * Per-conversation options passed to createConversation will be merged on top of this.
     */
    useMessageOptions: UseMessageOptions;
    /**
     * Whether to automatically save messages when they are changed.
     * @default false
     */
    autoSaveMessages?: boolean;
    /**
     * Throttle time in milliseconds for auto-save operations.
     * Ensures messages are saved at most once per this interval during streaming updates.
     * Only effective when autoSaveMessages is true.
     * @default 1000
     */
    autoSaveThrottle?: number;
    /**
     * Optional storage strategy for conversations and messages.
     * When provided, conversation list and messages can be loaded and persisted.
     */
    storage?: ConversationStorageStrategy;
    /**
     * Called when the initial conversation list has been loaded from storage.
     * Only fired when storage.loadConversations is available and has completed.
     */
    onLoad?: (conversations: ConversationInfo[]) => void;
}
interface UseConversationReturn {
    conversations: Ref<ConversationInfo[]>;
    activeConversationId: Ref<string | null>;
    activeConversation: ComputedRef<Conversation | null>;
    createConversation: (params?: {
        /** 会话ID，不提供则自动生成 */
        id?: string;
        /** 会话标题 */
        title?: string;
        /** 自定义元数据 */
        metadata?: Record<string, unknown>;
        /** 覆盖默认的消息选项 */
        useMessageOptions?: Partial<UseMessageOptions>;
    }) => Conversation;
    switchConversation: (id: string) => Promise<Conversation | null>;
    deleteConversation: (id: string) => Promise<void>;
    clear: () => void;
    updateConversationTitle: (id: string, title?: string) => void;
    saveMessages: (id?: string) => void;
    sendMessage: (content: string) => void;
    abortActiveRequest: () => Promise<void>;
}

/**
 * 存储策略接口
 */
interface ConversationStorageStrategy {
    /**
     * Load all conversations (id and title only).
     */
    loadConversations: () => MaybePromise<ConversationInfo[]>;
    /**
     * Load all messages for a given conversation.
     */
    loadMessages: (conversationId: string) => MaybePromise<ChatMessage[]>;
    /**
     * Persist conversation metadata (create or update).
     */
    saveConversation: (conversation: ConversationInfo) => MaybePromise<void>;
    /**
     * Persist messages for a given conversation.
     */
    saveMessages: (conversationId: string, messages: ChatMessage[]) => MaybePromise<void>;
    /**
     * Optional method to delete a conversation and its messages.
     */
    deleteConversation?: (conversationId: string) => MaybePromise<void>;
}

/**
 * 本地存储策略
 */
declare class LocalStorageStrategy implements ConversationStorageStrategy {
    private storageKey;
    constructor(storageKey?: string);
    saveConversation(conversation: ConversationInfo): void;
    loadConversations(): ConversationInfo[];
    saveMessages(conversationId: string, messages: ChatMessage[]): void;
    loadMessages(conversationId: string): ChatMessage[];
    deleteConversation(conversationId: string): void;
}

/**
 * IndexedDB 存储策略
 */
declare class IndexedDBStrategy implements ConversationStorageStrategy {
    private dbName;
    private dbVersion;
    private db;
    constructor(dbName?: string, dbVersion?: number);
    /**
     * 获取或初始化数据库连接
     */
    private getDB;
    /**
     * 加载所有会话（只包含元数据）
     */
    loadConversations(): Promise<ConversationInfo[]>;
    /**
     * 加载指定会话的所有消息
     */
    loadMessages(conversationId: string): Promise<ChatMessage[]>;
    /**
     * 保存或更新会话元数据
     */
    saveConversation(conversation: ConversationInfo): Promise<void>;
    /**
     * 保存指定会话的消息
     */
    saveMessages(conversationId: string, messages: ChatMessage[]): Promise<void>;
    /**
     * 删除会话及其所有消息
     */
    deleteConversation(conversationId: string): Promise<void>;
}

interface LocalStorageConfig {
    /** 存储键名 (default: 'tiny-robot-ai-conversations') */
    key?: string;
}
interface IndexedDBConfig {
    /** 数据库名称 (default: 'tiny-robot-ai-db') */
    dbName?: string;
    /** 数据库版本 (default: 1) */
    dbVersion?: number;
}
/**
 * LocalStorage 策略工厂函数
 */
declare function localStorageStrategyFactory(config?: LocalStorageConfig): ConversationStorageStrategy;
/**
 * IndexedDB 策略工厂函数
 */
declare function indexedDBStorageStrategyFactory(config?: IndexedDBConfig): ConversationStorageStrategy;

/**
 * 工具函数模块
 * 提供一些实用的辅助函数
 */

/**
 * 处理SSE流式响应
 * @param response fetch响应对象
 * @param handler 流处理器
 */
declare function handleSSEStream(response: Response, handler: StreamHandler, signal?: AbortSignal): Promise<void>;
/**
 * 格式化消息
 * 将各种格式的消息转换为标准的ChatMessage格式
 * @param messages 消息数组
 * @returns 标准格式的消息数组
 */
declare function formatMessages(messages: Array<ChatMessage | string>): ChatMessage[];
/**
 * 从响应中提取文本内容
 * @param response 聊天完成响应
 * @returns 文本内容
 */
declare function extractTextFromResponse(response: ChatCompletionResponse): string;
/**
 * 将 SSE 流转换为异步生成器。
 * 将服务器发送事件（SSE）流式响应转换为异步生成器，逐个产出解析后的数据
 *
 * 当取消信号被触发时，会抛出 name 为 'AbortError' 的错误
 * @param response fetch 响应对象
 * @param options 配置选项
 * @param options.signal 可选的取消信号，用于中断流处理
 * @returns 异步生成器，产出类型为 T 的数据
 * @template T 生成器产出的数据类型，默认为 any
 */
declare function sseStreamToGenerator<T = any>(response: Response, options?: {
    signal?: AbortSignal;
}): AsyncGenerator<T, void, unknown>;

declare const useConversation: (options: UseConversationOptions) => UseConversationReturn;

declare const lengthPlugin: (options?: UseMessagePlugin & {
    continueContent?: string;
}) => UseMessagePlugin;

type MaybeRef<T> = T | Ref<T> | ComputedRef<T>;
type UseMessageSkillPluginOptions = UseMessagePlugin & {
    /**
     * 当前 skill 选择模式，默认 manual。支持普通值、ref 或 computed。
     */
    mode?: MaybeRef<'manual' | 'auto' | 'none' | undefined>;
    /**
     * skills 支持普通数组、ref 或 computed。
     *
     * manual 模式下表示已经选中的完整 skills，不建议和 skillNames 同时传。
     * auto 模式下表示候选 skill 集合，同时作为默认 getSkillByName 来源，不建议和 getSkillCandidates / getSkillByName 同时传。
     * 传入 selection 时，skills 只作为默认候选集合和 getSkillByName 来源。
     */
    skills?: MaybeRef<SkillDefinition[] | undefined>;
    /**
     * manual 模式下最终启用的 skill names。支持普通数组、ref 或 computed。
     *
     * 只用于 manual 模式。使用 skillNames 时需要提供 getSkillByName。
     * auto 模式请使用 preferredSkillNames。
     */
    skillNames?: MaybeRef<string[] | undefined>;
    /**
     * auto 模式下的 preferred skill names。支持普通数组、ref 或 computed。
     */
    preferredSkillNames?: MaybeRef<string[] | undefined>;
    /**
     * auto 模式下最多启用的 skill 数。支持普通值、ref 或 computed。
     */
    maxSelectedSkills?: MaybeRef<number | undefined>;
    /**
     * 高级入口，类型与 core skillPlugin 的 selection 一致。
     *
     * 传入后会覆盖顶层 mode / skillNames / preferredSkillNames / maxSelectedSkills 配置。
     * 需要响应式时请使用 getter，在函数内读取 ref；静态配置可直接传 plain object。
     */
    selection?: SkillSelection | ((context: BasePluginContext) => MaybePromise<SkillSelection>);
    /**
     * auto 模式下提供候选摘要。不建议和 skills 同时传。
     */
    getSkillCandidates?: (context: BasePluginContext) => MaybePromise<SkillCandidate[]>;
    /**
     * 根据 name 解析完整 skill。
     *
     * manual + skillNames、auto + getSkillCandidates 时需要提供。
     * 如果传了 skills 且没有传 getSkillByName，会默认从 skills 中按 name 查找。
     */
    getSkillByName?: (name: string, context: BasePluginContext) => MaybePromise<SkillDefinition | undefined>;
    /**
     * skills 解析并转换为请求上下文后触发。
     */
    onSkillsResolved?: (skillContext: SkillRequestContext, context: BasePluginContext) => MaybePromise<void>;
    /**
     * 新的 skill instructions 生成并写入 skill context 后立即触发。
     */
    onInstructionsResolved?: (skillContext: SkillRequestContext, context: BasePluginContext) => MaybePromise<void>;
    /**
     * auto 模式下，模型通过 select_skills 工具选择 skill names 后触发。
     */
    onSkillSelectionResolved?: (event: {
        mode: 'auto';
        candidates: SkillCandidate[];
        preferredSkillNames?: string[];
        requestedSkillNames: string[];
    }, context: BasePluginContext) => MaybePromise<void>;
};
declare const skillPlugin: (options: UseMessageSkillPluginOptions) => UseMessagePlugin;

declare const thinkingPlugin: (options?: UseMessagePlugin) => UseMessagePlugin;

interface UseMessageToolActionContext extends BasePluginContext {
    assistantMessage: ChatMessage;
    /**
     * 当前工具的来源。
     */
    toolSource?: ToolSource;
    /**
     * @deprecated use `assistantMessage` instead
     */
    currentMessage: ChatMessage;
}
interface UseMessageCallToolContext extends UseMessageToolActionContext {
    toolMessage: ChatMessage;
}
interface UseMessageToolCallContext extends BasePluginContext {
    assistantMessage: ChatMessage;
    /**
     * 当前工具的来源。
     */
    toolSource: ToolSource;
    /**
     * @deprecated use `assistantMessage` instead
     */
    primaryMessage: ChatMessage;
    toolMessage: ChatMessage;
}
declare const toolPlugin: (options: UseMessagePlugin & {
    /**
     * 获取工具列表的函数。
     */
    getTools: (context: BasePluginContext) => MaybePromise<ToolProviderItem[]>;
    /**
     * 在处理包含 tool_calls 的响应前调用。
     */
    beforeCallTools?: (toolCalls: ToolCall[], context: UseMessageToolActionContext) => Promise<void>;
    /**
     * 执行单个工具调用并返回其文本结果的函数。
     */
    callTool: (toolCall: ToolCall, context: UseMessageCallToolContext) => MaybeStreamableResult<string | Record<string, any>>;
    /**
     * 工具调用开始时的回调函数。
     * 触发时机：工具消息已创建并追加后，调用 callTool 之前触发。
     * @param toolCall - 工具调用对象
     * @param context - 插件上下文，包含当前工具消息
     */
    onToolCallStart?: (toolCall: ToolCall, context: UseMessageToolCallContext) => void;
    /**
     * 工具调用结束时的回调函数。
     * 触发时机：工具调用完成（成功、失败或取消）时触发。
     * @param toolCall - 工具调用对象
     * @param context - 插件上下文，包含当前工具消息、状态和错误信息
     * @param context.status - 工具调用状态：'success' | 'failed' | 'cancelled'
     * @param context.error - 当状态为 'failed' 或 'cancelled' 时，可能包含错误信息
     */
    onToolCallEnd?: (toolCall: ToolCall, context: UseMessageToolCallContext & {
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
}) => UseMessagePlugin;

declare const useMessage: (options: UseMessageOptions) => UseMessageReturn;

export { AIClient, AIModelConfig, AsyncStreamableResult, BaseModelProvider, type BasePluginContext, type ChatCompletion, ChatCompletionRequest, ChatCompletionResponse, ChatMessage, type Choice, type CompletionChoice, type Conversation, type ConversationInfo, type ConversationStorageStrategy, type DeltaChoice, type IndexedDBConfig, IndexedDBStrategy, type LocalStorageConfig, LocalStorageStrategy, MaybePromise, MaybeStreamableResult, type MessageRequestBody, OpenAIProvider, type RequestProcessingState, type RequestState, type ResponseProvider, SkillCandidate, SkillDefinition, SkillRequestContext, SkillSelection, StreamHandler, type Tool, ToolCall, type Usage, type UseConversationOptions, type UseConversationReturn, type UseMessageCallToolContext, type UseMessageOptions, type UseMessagePlugin, type UseMessageReturn, type UseMessageSkillPluginOptions, type UseMessageToolActionContext, type UseMessageToolCallContext, extractTextFromResponse, formatMessages, handleSSEStream, indexedDBStorageStrategyFactory, lengthPlugin, localStorageStrategyFactory, skillPlugin, sseStreamToGenerator, thinkingPlugin, toolPlugin, useConversation, useMessage };
