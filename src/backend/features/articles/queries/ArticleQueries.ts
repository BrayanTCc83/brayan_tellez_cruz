import type { ContentLanguage } from "../../../../common/validations/contentSchemas";
import { buildGetEndpoint, strapiFetch, type StrapiQuery } from "../../../utils/StrapiFetch";
import { strapiArticleDetail, strapiArticlePage } from "../validations/ArticlePayload";

const sort = ["publishedAt:desc", "documentId:asc"];

const localeCodes = {
    es: ["es", "es-MX"],
    en: ["en", "en-US"],
    zh: ["zh", "zh-CH", "zh-CN"],
};

function translationFilter(lang: ContentLanguage, search?: string) {
    return {
        publishedAt: { $notNull: true },
        language: {
            isEnabled: { $eq: true },
            code: { $in: localeCodes[lang] },
        },
        ...(search && { title: { $containsi: search } }),
    };
}

async function fetchArticles(query: StrapiQuery): Promise<unknown> {
    const response = await strapiFetch({ endpoint: buildGetEndpoint("articles", { ...query, status: "published" }) });
    if (!response.ok) {
        throw new Error(`Strapi article request failed with status ${response.status}`);
    }
    return response.json();
}

export async function queryArticlePage(lang: ContentLanguage, page: number, pageSize: number, search?: string) {
    const translation = translationFilter(lang, search);
    const payload = await fetchArticles({
        fields: ["slug", "isVisible", "isFeatured", "createdAt", "updatedAt", "publishedAt"],
        sort,
        pagination: { page, pageSize },
        filters: { $and: [{ isVisible: { $eq: true } }, { translations: translation }] },
        populate: {
            cover: true,
            translations: {
                fields: ["title", "description", "readingTime", "publishedAt"],
                filters: translation,
                populate: { language: true },
            },
        },
    });

    return strapiArticlePage.parse(payload);
}

export async function queryArticle(lang: ContentLanguage, slug: string) {
    const translation = translationFilter(lang);
    const query: StrapiQuery = {
        pagination: { page: 1, pageSize: 1 },
        filters: { $and: [{ isVisible: { $eq: true } }, { slug: { $eq: slug } }, { translations: translation }] },
        populate: {
            cover: true,
            translations: {
                filters: translation,
                populate: { language: true, seo: { populate: { image: true } } },
            },
        },
    };

    const payload = await fetchArticles(query);
    const result = strapiArticleDetail.safeParse(payload);
    if (result.success) {
        return result.data.data[0];
    }

    // Blocks are returned as an attribute. A Dynamic Zone requires explicit population.
    query.populate = {
        ...query.populate,
        translations: {
            filters: translation,
            populate: {
                language: true,
                seo: { populate: { image: true } },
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
    return strapiArticleDetail.parse(await fetchArticles(query)).data[0];
}
