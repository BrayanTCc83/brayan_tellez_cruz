import type { BookModel } from "./BookModel";
import type { LocalizedIdentity } from "./LanguageModel";
import type { ReviewTranslationModel } from "./ReviewTranslationModel";
import type { StrapiModel } from "./StrapiModel";

export interface ReviewModel extends StrapiModel {
    slug: string;
    book: BookModel;
    rating: number | null;
    readingDate: string | null;
    isVisible: boolean;
    isFeatured: boolean;
    translations: ReviewTranslationModel[];
}

export interface LocalizedReviewModel extends
    Omit<ReviewModel, "translations">,
    LocalizedIdentity,
    Pick<ReviewTranslationModel, "title" | "description" | "content" | "containsSpoilers" | "seo"> {}

export type ReviewSummaryModel = Pick<
    LocalizedReviewModel,
    "documentId" | "slug" | "title" | "description" | "book" |
    "rating" | "readingDate" | "containsSpoilers" |
    "language" | "translationDocumentId" | "translationPublishedAt"
>;
