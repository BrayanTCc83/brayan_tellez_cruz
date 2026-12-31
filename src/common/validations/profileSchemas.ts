import { z } from "zod";
import { content, dateTime, documentFields, httpUrl, language, media, nullableText, seo, slug, text } from "./contentSchemas";

const optionalMedia = media.nullish().transform(value => value ?? null);
const optionalUrl = httpUrl.nullish().transform(value => value ?? null);
const nullableDate = z.iso.date().nullish().transform(value => value ?? null);
export const profileLabel = z.object({
    id: z.number().int(),
    title: text.min(1),
    description: nullableText,
});
const position = {
    logo: optionalMedia,
    startDate: nullableDate,
    endDate: nullableDate,
};
export const profileEducation = profileLabel.extend({ ...position, institution: text.min(1) });
export const profileExperience = profileLabel.extend({ ...position, organization: text.min(1) });
export const profileSkill = profileLabel.extend({ key: text.min(1), icon: optionalMedia });
export const profileHobby = profileLabel.extend({ key: text.min(1), image: optionalMedia });
export const spokenLanguage = z.object({
    id: z.number().int(),
    language,
    proficiency: text.min(1),
});
const featuredTechnology = z.object({
    ...documentFields,
    name: text.min(1),
    slug,
    icon: optionalMedia,
    color: nullableText,
});
export const featuredProfileProject = z.object({
    documentId: text.min(1),
    slug,
    title: text.min(1),
    subtitle: nullableText,
    description: text,
    cover: optionalMedia,
    images: z.array(media),
    technologies: z.array(featuredTechnology),
    repositoryUrl: optionalUrl,
    projectUrl: optionalUrl,
});
export const profileFields = z.object({
    ...documentFields,
    name: text.min(1),
    photo: media,
    githubUrl: optionalUrl,
    linkedinUrl: optionalUrl,
    youtubeUrl: optionalUrl,
});
export const profileTranslation = z.object({
    language,
    credentials: text.min(1),
    introduction: text.min(1),
    content,
    seo: seo.nullish().transform(value => value ?? null),
});
export const localizedProfileView = profileFields.extend({
    ...profileTranslation.shape,
    translationDocumentId: text.min(1),
    translationPublishedAt: dateTime,
    featuredProject: featuredProfileProject.nullable(),
    education: z.array(profileEducation),
    experience: z.array(profileExperience),
    skills: z.array(profileSkill),
    hobbies: z.array(profileHobby),
    spokenLanguages: z.array(spokenLanguage),
});
