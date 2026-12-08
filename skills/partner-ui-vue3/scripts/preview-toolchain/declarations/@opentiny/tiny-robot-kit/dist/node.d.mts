import { F as FsSkillLoadOptions, G as GithubSkillLoadOptions, d as SkillLoadJob, e as SkillLoadResult, g as SkillStorage$1, a as SkillDefinition, i as SkillSummary, j as SkillLoadWarning, M as MemorySkillStorage, h as SkillImporter } from './memory-D5-6x16B.mjs';
export { S as SkillCandidate, b as SkillImportJob, c as SkillImportResult } from './memory-D5-6x16B.mjs';

type SkillLoadOptions = FsSkillLoadOptions | GithubSkillLoadOptions;
declare function loadSkillWithDetails(options: SkillLoadOptions): SkillLoadJob<SkillLoadResult>;
declare function loadSkill(options: SkillLoadOptions): SkillLoadJob;

/** 一个标准 skill 目录集合的文件系统 storage。 */
interface FsSkillStorageOptions {
    root: string;
    /** 只读 storage 不允许 add/import 写入，也不允许 delete。 */
    readonly?: boolean;
}
declare class FsSkillStorage implements SkillStorage$1<SkillLoadOptions> {
    readonly root: string;
    readonly readonly: boolean;
    constructor(options: FsSkillStorageOptions);
    add(skill: SkillDefinition): Promise<SkillDefinition>;
    get(name: string): Promise<SkillDefinition | undefined>;
    has(name: string): Promise<boolean>;
    delete(name: string): Promise<boolean>;
    list(): Promise<SkillSummary[]>;
    import(options: SkillLoadOptions): Promise<{
        name: string;
        skill: SkillDefinition;
        warnings: SkillLoadWarning[];
    }> & {
        cancel: () => void;
    };
    private readSkillDirectory;
    private readSkillEntry;
    private readResourceDescriptors;
    private readResourceFiles;
    private writeResource;
    private writeSkillDirectory;
    private backupExistingDirectory;
    private rollbackInstalledDirectory;
    private restoreBackupDirectory;
    private getStoredSkill;
    private getSkillDirectory;
    private assertWritable;
}
declare function createFsSkillStorage(options: FsSkillStorageOptions): FsSkillStorage;

type SkillImportOptions = SkillLoadOptions;
type SkillStorage = SkillStorage$1<SkillImportOptions>;

declare const importSkill: SkillImporter<SkillLoadOptions>;
declare function createMemorySkillStorage(): MemorySkillStorage<SkillLoadOptions>;

export { FsSkillLoadOptions, FsSkillStorage, type FsSkillStorageOptions, GithubSkillLoadOptions, MemorySkillStorage, SkillDefinition, type SkillImportOptions, SkillLoadJob, type SkillLoadOptions, SkillLoadResult, type SkillStorage, SkillSummary, createFsSkillStorage, createMemorySkillStorage, importSkill, loadSkill, loadSkillWithDetails };
