import type { RichContent } from "./RichContentModel";
import type { SeoModel } from "./SeoModel";
import type { TranslationModel } from "./TranslationModel";

export interface ProjectTranslationModel extends TranslationModel {
    title: string;
    subtitle: string | null;
    description: string;
    content: RichContent;
    objectives: string;
    seo: SeoModel | null;
}