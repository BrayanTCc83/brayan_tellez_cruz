import type { RichContent } from "./RichContentModel";
import type { SeoModel } from "./SeoModel";
import type { TranslationModel } from "./TranslationModel";

export interface ReviewTranslationModel extends TranslationModel {
    title: string;
    description: string;
    content: RichContent;
    containsSpoilers: boolean;
    seo: SeoModel | null;
}
