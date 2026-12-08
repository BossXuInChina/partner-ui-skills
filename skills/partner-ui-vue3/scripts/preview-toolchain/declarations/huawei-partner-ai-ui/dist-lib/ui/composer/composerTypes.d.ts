import type { Component } from 'vue';
/** Product-owned configuration; this module contains no demo choices or business calls. */
export interface ComposerSkill {
    id: string;
    label: string;
}
export interface ComposerSkillOption extends ComposerSkill {
    disabled?: boolean;
}
export interface ComposerRequestContext {
    aiEnabled: boolean;
    mode: string;
    skill?: ComposerSkill;
}
export interface ComposerModeOption {
    value: string;
    label: string;
    icon?: Component;
    disabled?: boolean;
}
export interface WelcomeBusinessEntry {
    id: string;
    title: string;
    description: string;
    icon?: Component;
    query?: string;
    disabled?: boolean;
}
