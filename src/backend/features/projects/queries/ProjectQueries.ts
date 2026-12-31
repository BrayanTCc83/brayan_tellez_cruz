import type { ContentLanguage } from "../../../../common/validations/contentSchemas";
import { translationFilter } from "../../../common/queries/Translation";
import { z } from "zod";
import { buildGetEndpoint, getStrapiApiUrl, readStrapiJson, strapiFetch, type StrapiQuery } from "../../../utils/StrapiFetch";
import { strapiProjectDetail, strapiProjectPage } from "../validations/projectSchemas";

async function fetchProjects(query: StrapiQuery): Promise<unknown> {
    const response = await strapiFetch({ endpoint: buildGetEndpoint("projects", { ...query, status: "published" }) });
    if (!response.ok) {
        throw new Error(`Strapi project request failed with status ${response.status}`);
    }
    return readStrapiJson(response);
}

const summaryFields = ["slug", "realizationDate", "isFeatured", "isVisible", "requireLegalAdvice", "publishedAt"];
const translationFields = ["title", "subtitle", "description", "publishedAt"];
const sort = ["realizationDate:desc", "documentId:asc"];
const summaryPopulate = { cover: true, images: true, technologies: { populate: { icon: true } } };

function projectFilters(translation: ReturnType<typeof translationFilter>, extra?: Record<string, unknown>) {
    return { $and: [{ isVisible: { $eq: true } }, { translations: translation }, ...(extra ? [extra] : [])] };
}

export async function queryProjectPage(lang: ContentLanguage, page: number, pageSize: number, search?: string) {
    const translation = translationFilter(lang, search);
    const payload = await fetchProjects({
        fields: summaryFields,
        pagination: { page, pageSize },
        filters: projectFilters(translation),
        sort,
        populate: {
            ...summaryPopulate,
            translations: { fields: translationFields, filters: translation, populate: { language: true } },
        },
    });

    return { result: strapiProjectPage.parse(payload), origin: getStrapiApiUrl().origin };
}

export async function queryProjectDetail(lang: ContentLanguage, criteria: Record<string, unknown>) {
    const translation = translationFilter(lang);
    const payload = await fetchProjects({
        filters: projectFilters(translation, criteria),
        sort,
        pagination: { page: 1, pageSize: 1 },
        populate: {
            ...summaryPopulate,
            clients: { populate: { logo: true } },
            translations: {
                filters: translation,
                populate: { language: true, seo: { populate: { image: true } } },
            },
        },
    });

    return {
        projects: z.object({ data: z.array(strapiProjectDetail).max(1) }).parse(payload).data,
        origin: getStrapiApiUrl().origin,
    };
}
