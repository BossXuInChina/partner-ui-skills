export interface InformationSourcesPart {
    type: 'information-sources';
    links: string[];
}
export declare function sourceLink(value: unknown): string | undefined;
export declare function sourceLinkLabel(href: string): string;
