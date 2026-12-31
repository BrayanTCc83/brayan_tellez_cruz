import type { LocalizedReviewModel, ReviewSummaryModel } from "../../../../common/models/ReviewModel";
import { routeLanguageCode, type ContentLanguage } from "../../../../common/validations/contentSchemas";
import { resolveMedia } from "../../../common/utils/resolveMedia";
import { getStrapiApiUrl } from "../../../utils/StrapiFetch";
import { normalizeBook } from "../../books/services/BookService";
import { queryReview, queryReviewPage } from "../queries/ReviewQueries";

type Review = Awaited<ReturnType<typeof queryReviewPage>>["data"][number];

function localize<T extends Review["translations"][number]>(
    review: Omit<Review, "translations"> & { translations: T[] },
    lang: ContentLanguage,
    origin: string,
) {
    const [translation, duplicate] = review.translations;
    if (!review.isVisible || !review.publishedAt || !translation?.publishedAt || duplicate ||
        !translation.language.isEnabled || routeLanguageCode(translation.language.code) !== lang) {
        throw new Error("Unexpected review publication or translation");
    }

    const summary: ReviewSummaryModel = {
        documentId: review.documentId,
        slug: review.slug,
        book: normalizeBook(review.book, origin),
        rating: review.rating !== null && review.rating > 5 ? review.rating / 2 : review.rating,
        readingDate: review.readingDate,
        title: translation.title,
        description: translation.description,
        containsSpoilers: translation.containsSpoilers ?? translation.containSpoilers ?? false,
        language: translation.language,
        translationDocumentId: translation.documentId,
        translationPublishedAt: translation.publishedAt,
    };
    return { summary, translation };
}

export async function listReviews(lang: ContentLanguage, page: number, pageSize: number, search?: string) {
    const { data, meta } = await queryReviewPage(lang, page, pageSize, search);
    const origin = getStrapiApiUrl().origin;
    return { data: data.map(review => localize(review, lang, origin).summary), meta };
}

export async function findReview(lang: ContentLanguage, slug: string): Promise<LocalizedReviewModel | null> {
    const review = await queryReview(lang, slug);
    if (!review) {
        return null;
    }
    if (review.slug !== slug) {
        throw new Error("Unexpected review slug");
    }

    const origin = getStrapiApiUrl().origin;
    const { summary, translation } = localize(review, lang, origin);
    const seo = translation.seo;
    return {
        ...summary,
        id: review.id,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt,
        publishedAt: review.publishedAt,
        isVisible: review.isVisible,
        isFeatured: review.isFeatured,
        content: translation.content.map(block => block.__component === "content.image"
            ? { ...block, image: resolveMedia(block.image, origin) }
            : block),
        seo: seo && { ...seo, image: resolveMedia(seo.image, origin) },
    };
}
