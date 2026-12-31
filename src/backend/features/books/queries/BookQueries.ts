import { buildGetEndpoint, readStrapiJson, strapiFetch, type StrapiQuery } from "../../../utils/StrapiFetch";
import { bookPage } from "../../../../common/validations/bookSchemas";

export const bookPopulate = {
    authors: { populate: { photo: true } },
    cover: true,
    language: true,
    genres: true,
} satisfies StrapiQuery["populate"];

export async function queryBooks(page: number, pageSize: number, search?: string, slug?: string) {
    const filters = {
        ...(search && { title: { $containsi: search } }),
        ...(slug && { slug: { $eq: slug } }),
    };
    const endpoint = buildGetEndpoint("books", {
        status: "published",
        sort: ["title:asc", "documentId:asc"],
        pagination: { page, pageSize },
        ...(Object.keys(filters).length && { filters }),
        populate: bookPopulate,
    });
    const response = await strapiFetch({ endpoint });
    if (!response.ok) {
        throw new Error(`Strapi book request failed with status ${response.status}`);
    }
    return bookPage.parse(await readStrapiJson(response));
}
