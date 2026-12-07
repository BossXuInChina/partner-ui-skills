export declare const GENUI_CATALOG_VERSION: "1.0.0";
export declare const GENUI_CARD_THEME_CLASS: "partner-ai-card-theme";
export type GenUiCardType = 'ai-summary' | 'business-table' | 'business-navigation' | 'information-sources' | 'ai-notice' | 'workspace-smart-card' | 'intent-clarification' | 'message-action';
export interface GenUiActionDescriptor {
    event: string;
    description: string;
    payloadSchema: Record<string, unknown>;
}
export interface GenUiCatalogEntry {
    type: GenUiCardType;
    component: string;
    packageEntry: 'huawei-partner-ai-ui/parts';
    summary: string;
    inputSchema: Record<string, unknown>;
    allowedActions: readonly GenUiActionDescriptor[];
    localOnlyProps: readonly string[];
    validExample: {
        cardId: string;
        type: GenUiCardType;
        props: Record<string, unknown>;
    };
}
export interface GenUiCatalogDocument {
    schemaVersion: typeof GENUI_CATALOG_VERSION;
    packageName: 'huawei-partner-ai-ui';
    cardThemeClass: typeof GENUI_CARD_THEME_CLASS;
    envelopeSchema: Record<string, unknown>;
    hostFacilitiesNote: string;
    cards: readonly GenUiCatalogEntry[];
}
export declare const GENUI_CATALOG: GenUiCatalogDocument;
export declare function getGenUiPromptCatalog(): GenUiCatalogDocument;
