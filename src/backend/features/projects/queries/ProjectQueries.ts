import { z } from "zod";
import { buildGetEndpoint, getStrapiApiUrl, strapiFetch, type StrapiQuery } from "../../../utils/StrapiFetch";
import { strapiProjectDetail, strapiProjectPage } from "../validations/projectSchemas";

async function fetchProjects(query: StrapiQuery): Promise<unknown> {
    const response = await strapiFetch({ endpoint: buildGetEndpoint("projects", { ...query, status: "published" }) });
    if (!response.ok) {
        throw new Error(`Strapi project request failed with status ${response.status}`);
    }
    return response.json();
}

const summaryFields = ["slug", "realizationDate", "isFeatured", "isVisible", "requireLegalAdvice", "publishedAt"];
const translationFields = ["title", "subtitle", "description", "publishedAt"];
const sort = ["realizationDate:desc", "documentId:asc"];
const translationFilter = { publishedAt: { $notNull: true } };
const summaryPopulate = { cover: true, images: true, technologies: { populate: { icon: true } } };

function projectFilters(extra?: Record<string, unknown>) {
    return { $and: [{ isVisible: { $eq: true } }, { translations: translationFilter }, ...(extra ? [extra] : [])] };
}

export async function queryProjectPage(page: number, pageSize: number, search?: string) {
    const criteria = search ? { translations: { ...translationFilter, title: { $containsi: search } } } : undefined;
    const payload = await fetchProjects({
        fields: summaryFields,
        pagination: { page, pageSize },
        filters: projectFilters(criteria),
        sort,
        populate: {
            ...summaryPopulate,
            translations: { fields: translationFields, filters: translationFilter },
        },
    });

    return { result: strapiProjectPage.parse(payload), origin: getStrapiApiUrl().origin };
}

export async function queryProjectDetail(criteria: Record<string, unknown>) {
    const payload = await fetchProjects({
        filters: projectFilters(criteria),
        sort,
        pagination: { page: 1, pageSize: 1 },
        populate: {
            ...summaryPopulate,
            clients: { populate: { logo: true } },
            translations: {
                filters: translationFilter,
                populate: { seo: { populate: { image: true } } },
            },
        },
    });

    return {
        projects: z.object({ data: z.array(strapiProjectDetail).max(1) }).parse(payload).data,
        origin: getStrapiApiUrl().origin,
    };
}
