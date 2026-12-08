type SkillFileKind = 'text' | 'binary';
/**
 * skill 文件基础描述。
 */
interface SkillFileDescriptor {
    /**
     * skill 内相对路径。
     */
    path: string;
    /**
     * 文件类型。
     */
    kind: SkillFileKind;
    /**
     * 文件 MIME 类型。
     */
    mimeType?: string;
    /**
     * 文件大小（字节）。
     */
    size?: number;
    /**
     * 最后修改时间。
     */
    lastModified?: number;
    /**
     * 自定义元数据。
     */
    metadata?: Record<string, unknown>;
}
interface SkillResourceBase<K extends SkillFileKind> extends Omit<SkillFileDescriptor, 'kind'> {
    /**
     * 文件类型。
     */
    kind: K;
    /** 资源 ID，用于在 storage 内定位文件内容。 */
    resourceId: string;
}
type SkillTextResourceContent = {
    /** 已加载的文本内容，适合内存中的完整 skill。 */
    text: string;
    /** 读取文本内容。 */
    readText?: () => Promise<string>;
} | {
    /** 已加载的文本内容，适合内存中的完整 skill。 */
    text?: string;
    /** 读取文本内容。 */
    readText: () => Promise<string>;
};
type SkillBinaryResourceContent = {
    /** 已加载的二进制内容，适合内存中的完整 skill。 */
    binary: Uint8Array;
    /** 读取二进制内容。 */
    readBinary?: () => Promise<Uint8Array>;
} | {
    /** 已加载的二进制内容，适合内存中的完整 skill。 */
    binary?: Uint8Array;
    /** 读取二进制内容。 */
    readBinary: () => Promise<Uint8Array>;
};
/** skill 能力定义。 */
interface SkillDefinition {
    /**
     * 唯一 skill 名称。
     */
    name: string;
    /**
     * skill 描述。
     */
    description: string;
    /**
     * 注入模型的 instructions。
     */
    instructions: string;
    /**
     * skill 资源描述。
     */
    resources?: SkillResourceDescriptor[];
    /**
     * 自定义 metadata。
     */
    metadata?: Record<string, unknown>;
}
/** selection 阶段暴露给模型的 skill 候选项。 */
type SkillCandidate = Pick<SkillDefinition, 'name' | 'description' | 'metadata'>;
/** skill 资源文件描述；文本资源至少包含 text/readText 之一，二进制资源至少包含 binary/readBinary 之一。 */
type SkillResourceDescriptor = (SkillResourceBase<'text'> & SkillTextResourceContent & {
    /** 已加载的二进制内容，适合内存中的完整 skill。 */
    binary?: Uint8Array;
    /** 读取二进制内容。 */
    readBinary?: () => Promise<Uint8Array>;
}) | (SkillResourceBase<'binary'> & SkillBinaryResourceContent & {
    /** 已加载的文本内容，适合内存中的完整 skill。 */
    text?: string;
    /** 读取文本内容。 */
    readText?: () => Promise<string>;
});

type SkillLoadWarning = {
    code: string;
    message: string;
    path?: string;
};
type SkillLoadResult = {
    skill: SkillDefinition;
    warnings: SkillLoadWarning[];
};
type SkillLoadJob<T = SkillDefinition> = Promise<T> & {
    cancel(): void;
};
type SkillLoadProgressPhase = 'discover' | 'read' | 'download' | 'parse' | 'store' | 'complete';
interface SkillLoadProgressEvent {
    /**
     * 当前加载阶段。不同 source 可按自身能力选择上报阶段。
     */
    phase: SkillLoadProgressPhase;
    /**
     * 当前阶段已处理的数量。
     */
    loaded: number;
    /**
     * 当前阶段总数量；目录遍历或远端下载时可能未知。
     */
    total?: number;
    /**
     * 当前处理的 skill 内相对路径。
     */
    path?: string;
    /**
     * 面向调用方展示或记录的补充说明。
     */
    message?: string;
}
type SkillLoadBaseOptions = {
    /**
     * skill 入口文件名。
     */
    entryFile?: string;
    /**
     * 启用后，非致命问题会直接抛出为错误。
     */
    strict?: boolean;
    /**
     * @experimental
     *
     * 加载进度回调预留。当前 loader 暂未实现进度事件上报。
     */
    onProgress?: (event: SkillLoadProgressEvent) => void;
};
type BrowserSkillLoadOptions = SkillLoadBaseOptions & ({
    source: 'browser';
    fileList: ArrayLike<File>;
    directoryHandle?: never;
} | {
    source: 'browser';
    directoryHandle: FileSystemDirectoryHandle;
    fileList?: never;
});
type FsSkillLoadOptions = SkillLoadBaseOptions & {
    source: 'fs';
    root: string;
    ignoredDirectories?: string[];
};
type GithubSkillLoadOptions = SkillLoadBaseOptions & {
    source: 'github';
    /**
     * GitHub 仓库，格式为 `owner/repo`。
     */
    repo: string;
    /**
     * 分支、标签或 commit SHA。省略时使用仓库默认分支。
     */
    ref?: string;
    /**
     * 仓库内 skill 根目录（含 SKILL.md），例如 `skills/weather`。
     */
    path: string;
};

/** skill 摘要，用于 list()。 */
interface SkillSummary {
    name: string;
    description: string;
    resourceCount: number;
    metadata?: Record<string, unknown>;
}
/**
 * skill 持久化与导入。
 *
 * @example
 * await storage.add(skill)
 * const saved = await storage.get('weather')
 * const summaries = await storage.list()
 */
interface SkillStorage<TImportOptions> {
    add(skill: SkillDefinition): Promise<SkillDefinition>;
    get(name: string): Promise<SkillDefinition | undefined>;
    /** 判断 storage entry 是否存在，不验证内容是否可被完整读取。 */
    has(name: string): Promise<boolean>;
    delete(name: string): Promise<boolean>;
    list(): Promise<SkillSummary[]>;
    import(options: TImportOptions): SkillImportJob;
}
interface SkillImportResult {
    name: string;
    skill: SkillDefinition;
    warnings: SkillLoadWarning[];
}
/**
 * 进行中的导入操作；await 得到 SkillImportResult。
 *
 * @example
 * const job = storage.import({ source: 'browser', fileList: input.files })
 * job.cancel()
 * const { name, warnings } = await job
 */
type SkillImportJob = Promise<SkillImportResult> & {
    /** 中止导入。 */
    cancel(): void;
};
type SkillImporter<TImportOptions> = (options: TImportOptions) => SkillImportJob;

declare class MemorySkillStorage<TImportOptions> implements SkillStorage<TImportOptions> {
    private readonly importer;
    private skills;
    constructor(importer: SkillImporter<TImportOptions>);
    add(skill: SkillDefinition): Promise<SkillDefinition>;
    get(name: string): Promise<SkillDefinition | undefined>;
    has(name: string): Promise<boolean>;
    delete(name: string): Promise<boolean>;
    list(): Promise<SkillSummary[]>;
    import(options: TImportOptions): Promise<{
        name: string;
        skill: SkillDefinition;
        warnings: SkillLoadWarning[];
    }> & {
        cancel: () => void;
    };
}

export { type BrowserSkillLoadOptions as B, type FsSkillLoadOptions as F, type GithubSkillLoadOptions as G, MemorySkillStorage as M, type SkillCandidate as S, type SkillDefinition as a, type SkillImportJob as b, type SkillImportResult as c, type SkillLoadJob as d, type SkillLoadResult as e, type SkillResourceDescriptor as f, type SkillStorage as g, type SkillImporter as h, type SkillSummary as i, type SkillLoadWarning as j };
