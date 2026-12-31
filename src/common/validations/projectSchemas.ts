import { z } from "zod";
import { content, dateTime, documentFields, httpUrl, language, media, nullableText, pagination, seo, slug, text } from "./contentSchemas";

const optionalMedia = media.nullish().transform(value => value ?? null);
const optionalUrl = httpUrl.nullish().transform(value => value ?? null);
const technology = z.object({
    ...documentFields,
    name: text,
    slug,
    icon: optionalMedia,
    color: nullableText,
});
const client = z.object({
    ...documentFields,
    name: text,
    slug,
    logo: optionalMedia,
    website: optionalUrl,
});

export const projectTranslationFields = z.object({
    language,
    title: text.min(1),
    subtitle: nullableText,
    description: text.nullish().transform(value => value ?? ""),
});
export const projectSummaryFields = z.object({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
    slug,
    cover: optionalMedia,
    images: z.array(media).nullish().transform(value => value ?? []),
    technologies: z.array(technology).nullish().transform(value => value ?? []),
    realizationDate: z.iso.date().nullish().transform(value => value ?? null),
    isFeatured: z.boolean().default(false),
    isVisible: z.boolean(),
    requireLegalAdvice: z.boolean(),
});
export const projectDetailFields = projectSummaryFields.extend({
    ...documentFields,
    clients: z.array(client).nullish().transform(value => value ?? []),
    repositoryUrl: optionalUrl,
    projectUrl: optionalUrl,
    isPublic: z.boolean().default(false),
});

const localizedIdentity = projectTranslationFields.extend({
    translationDocumentId: text.min(1),
    translationPublishedAt: dateTime,
});

const localizedProjectCard = projectSummaryFields.omit({ publishedAt: true, isVisible: true }).extend(localizedIdentity.shape);
export const localizedProjectDetail = projectDetailFields.extend({
    ...localizedIdentity.shape,
    content,
    objectives: text,
    seo: seo.nullish().transform(value => value ?? null),
});
export const localizedProjectPage = z.object({
    data: z.array(localizedProjectCard),
    meta: z.object({ pagination }),
});
