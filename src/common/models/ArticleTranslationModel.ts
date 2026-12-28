import type { RichContent } from "./RichContentModel";
import type { SeoModel } from "./SeoModel";
import type { TranslationModel } from "./TranslationModel";

export interface ArticleTranslationModel extends TranslationModel {
    title: string;
    description: string;
    content: RichContent;
    readingTime: number;
    seo: SeoModel | null;
}
