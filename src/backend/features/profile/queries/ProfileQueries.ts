import type { ContentLanguage } from "../../../../common/validations/contentSchemas";
import { translationFilter } from "../../../common/queries/Translation";
import { buildGetEndpoint, readStrapiJson, strapiFetch, type StrapiQuery } from "../../../utils/StrapiFetch";
import { strapiProfileResponse } from "../validations/ProfilePayload";

export async function queryProfile(lang: ContentLanguage) {
    const translation = translationFilter(lang);
    const published = { publishedAt: { $notNull: true } };
    const labels: StrapiQuery = { filters: translation, populate: { language: true } };
    const query: StrapiQuery = {
        status: "published",
        fields: ["name", "githubUrl", "linkedinUrl", "youtubeUrl", "featuredProject", "createdAt", "updatedAt", "publishedAt"],
        filters: { $and: [published, { translations: translation }] },
        pagination: { page: 1, pageSize: 2 },
        populate: {
            photo: true,
            translations: { filters: translation, populate: { language: true, seo: { populate: { image: true } } } },
            education: { filters: published, populate: { logo: true, labels } },
            experience: { filters: published, populate: { logo: true, labels } },
            skills: { filters: published, populate: { icon: true, labels } },
            hobbies: { filters: published, populate: { image: true, labels } },
            spokenLanguages: { filters: published, populate: { language: true } },
        },
    };

    const response = await strapiFetch({ endpoint: buildGetEndpoint("profiles", query) });
    if (!response.ok) {
        throw new Error(`Strapi profile request failed with status ${response.status}`);
    }
    return strapiProfileResponse.parse(await readStrapiJson(response)).data[0];
}
