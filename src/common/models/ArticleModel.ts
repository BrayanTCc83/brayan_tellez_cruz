import type { ArticleTranslationModel } from "./ArticleTranslationModel";
import type { LocalizedIdentity } from "./LanguageModel";
import type { MediaModel } from "./MediaModel";
import type { StrapiModel } from "./StrapiModel";

export interface ArticleModel extends StrapiModel {
    slug: string;
    cover: MediaModel | null;
    isVisible: boolean;
    isFeatured: boolean;
    translations: ArticleTranslationModel[];
}

export interface LocalizedArticleModel extends
    Omit<ArticleModel, "translations">,
    LocalizedIdentity,
    Pick<ArticleTranslationModel, "title" | "description" | "content" | "readingTime" | "seo"> {}

export type ArticleSummaryModel = Pick<
    LocalizedArticleModel,
    "documentId" | "slug" | "title" | "description" | "cover" |
    "readingTime" | "language" | "translationDocumentId" | "translationPublishedAt"
>;
