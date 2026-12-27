import type { LanguageModel } from "./LanguageModel";
import type { StrapiModel } from "./StrapiModel";

export interface TranslationModel extends StrapiModel {
    language: LanguageModel;
}