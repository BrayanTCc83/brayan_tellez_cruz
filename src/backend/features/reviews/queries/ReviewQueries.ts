import { translationFilter } from "../../../common/queries/Translation";
import type { ContentLanguage } from "../../../../common/validations/contentSchemas";
import { buildGetEndpoint, readStrapiJson, strapiFetch, type StrapiQuery } from "../../../utils/StrapiFetch";
import { bookPopulate } from "../../books/queries/BookQueries";
import { strapiReviewDetail, strapiReviewPage } from "../validations/ReviewPayload";

const visible = { isVisible: { $eq: true } };
const seo = { populate: { image: true } };
async function readReviews(query: StrapiQuery): Promise<unknown> {
    const response = await strapiFetch({ endpoint: buildGetEndpoint("reviews", { ...query, status: "published" }) });
    if (!response.ok) {
        throw new Error(`Strapi review request failed with status ${response.status}`);
    }
    return readStrapiJson(response);
}

export async function queryReviewPage(lang: ContentLanguage, page: number, pageSize: number, search?: string) {
    const translation = translationFilter(lang, search);
    const payload = await readReviews({
        pagination: { page, pageSize },
        sort: ["publishedAt:desc", "documentId:asc"],
        filters: { $and: [visible, { translations: translation }] },
        populate: {
            book: { populate: bookPopulate },
            translations: {
                fields: ["title", "description", "publishedAt", "containSpoilers"],
                filters: translation,
                populate: { language: true },
            },
        },
    });
    return strapiReviewPage.parse(payload);
}

export async function queryReview(lang: ContentLanguage, slug: string) {
    const translation = translationFilter(lang);
    const query: StrapiQuery = {
        pagination: { page: 1, pageSize: 1 },
        filters: { $and: [visible, { slug: { $eq: slug } }, { translations: translation }] },
        populate: {
            book: { populate: bookPopulate },
            translations: { filters: translation, populate: { language: true, seo } },
        },
    };
    const payload = await readReviews(query);
    const parsed = strapiReviewDetail.safeParse(payload);
    if (parsed.success) {
        return parsed.data.data[0];
    }

    query.populate = {
        ...query.populate,
        translations: {
            filters: translation,
            populate: {
                language: true,
                seo,
                content: {
                    on: {
                        "content.heading": true,
                        "content.paragraph": true,
                        "content.image": { populate: { image: true } },
                        "content.video": true,
                        "content.code": true,
                        "content.table": true,
                        "content.list": true,
                        "content.quote": true,
                        "content.callout": true,
                    },
                },
            },
        },
    };
    return strapiReviewDetail.parse(await readReviews(query)).data[0];
}
