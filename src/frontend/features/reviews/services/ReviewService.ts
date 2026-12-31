import { reviewDetail, reviewPage, type reviewSummary } from "../../../../common/validations/reviewSchemas";
import { routeLanguageCode } from "../../../../common/validations/contentSchemas";
import { CatalogRequestError, getCatalog } from "../../../common/services/CatalogService";
import type { z } from "zod";

function matchesLanguage(review: z.infer<typeof reviewSummary>, lang: string | undefined) {
    return review.language.isEnabled && routeLanguageCode(review.language.code) === lang;
}

export async function getReviews(searchParams: URLSearchParams, lang: string | undefined) {
    const result = await getCatalog(lang, "reviews", reviewPage, { searchParams });
    if (result.data.some(review => !matchesLanguage(review, lang))) {
        throw new CatalogRequestError(502);
    }
    return result;
}

export async function getReview(lang: string | undefined, slug: string | undefined) {
    const result = await getCatalog(lang, "reviews", reviewDetail, { detail: { slug } });
    if (!result.isVisible || !result.publishedAt || result.slug !== slug || !matchesLanguage(result, lang)) {
        throw new CatalogRequestError(502);
    }
    return result;
}
