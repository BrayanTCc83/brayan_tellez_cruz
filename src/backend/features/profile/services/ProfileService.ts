import type { LanguageModel } from "../../../../common/models/LanguageModel";
import type { LocalizedProfileViewModel } from "../../../../common/models/ProfileModel";
import { routeLanguageCode, type ContentLanguage } from "../../../../common/validations/contentSchemas";
import { featuredProfileProject } from "../../../../common/validations/profileSchemas";
import { resolveMedia } from "../../../common/utils/resolveMedia";
import { getStrapiApiUrl } from "../../../utils/StrapiFetch";
import { findProject } from "../../projects/services/ProjectService";
import { queryProfile } from "../queries/ProfileQueries";

type Label = { title: string; description: string | null; language: LanguageModel | null; publishedAt?: string | null };

function localize<T extends { labels: Label[]; publishedAt?: string | null }, R>(
    items: T[],
    lang: ContentLanguage,
    project: (item: T) => R,
) {
    return items.flatMap(item => {
        const [label, duplicate] = item.labels;
        if (!item.publishedAt || !label) {
            return [];
        }
        if (duplicate || !label.publishedAt || !label.language?.isEnabled || routeLanguageCode(label.language.code) !== lang) {
            throw new Error("Unexpected profile label or language");
        }
        return [{ ...project(item), title: label.title, description: label.description }];
    });
}

export async function getLocalizedProfile(lang: ContentLanguage): Promise<LocalizedProfileViewModel | null> {
    const profile = await queryProfile(lang);
    if (!profile) {
        return null;
    }

    const [translation, duplicate] = profile.translations;
    if (!profile.publishedAt || !translation?.publishedAt || duplicate ||
        !translation.language.isEnabled || routeLanguageCode(translation.language.code) !== lang) {
        throw new Error("Unexpected profile publication or translation");
    }

    const origin = getStrapiApiUrl().origin;
    const relatedProject = profile.featuredProject ? await findProject(lang, profile.featuredProject) : null;
    return {
        id: profile.id,
        documentId: profile.documentId,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
        publishedAt: profile.publishedAt,
        name: profile.name,
        photo: resolveMedia(profile.photo, origin),
        githubUrl: profile.githubUrl,
        linkedinUrl: profile.linkedinUrl,
        youtubeUrl: profile.youtubeUrl,
        language: translation.language,
        translationDocumentId: translation.documentId,
        translationPublishedAt: translation.publishedAt,
        credentials: translation.credentials,
        introduction: translation.introduction,
        content: translation.content.map(block => block.__component === "content.image"
            ? { ...block, image: resolveMedia(block.image, origin) }
            : block),
        seo: translation.seo && { ...translation.seo, image: resolveMedia(translation.seo.image, origin) },
        featuredProject: relatedProject ? featuredProfileProject.parse(relatedProject) : null,
        education: localize(profile.education, lang, item => ({
            id: item.id, institution: item.institution, logo: resolveMedia(item.logo, origin),
            startDate: item.startDate, endDate: item.endDate,
        })),
        experience: localize(profile.experience, lang, item => ({
            id: item.id, organization: item.organization, logo: resolveMedia(item.logo, origin),
            startDate: item.startDate, endDate: item.endDate,
        })),
        skills: localize(profile.skills, lang, item => ({ id: item.id, key: item.key, icon: resolveMedia(item.icon, origin) })),
        hobbies: localize(profile.hobbies, lang, item => ({ id: item.id, key: item.key, image: resolveMedia(item.image, origin) })),
        spokenLanguages: profile.spokenLanguages.filter(item => item.publishedAt)
            .map(({ id, language, proficiency }) => ({ id, language, proficiency })),
    };
}
