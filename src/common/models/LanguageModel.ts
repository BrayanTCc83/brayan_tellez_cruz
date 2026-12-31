import type { StrapiModel } from "./StrapiModel";

export const SPANISH = "es";
export const ENGLISH = "en";
export const CHINESE = "zh";

export interface LanguageModel extends StrapiModel {
    name: string;
    nativeName: string;
    code: string;
    isEnabled: boolean;
}

export interface LanguageParams {
    lang: string;
}

export interface LocalizedIdentity {
    documentId: string;
    translationDocumentId: string;
    language: LanguageModel;
    translationPublishedAt: string;
}