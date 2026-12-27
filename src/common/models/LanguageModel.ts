import type { StrapiModel } from "./StrapiModel";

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