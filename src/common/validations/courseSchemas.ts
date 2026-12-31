import { z } from "zod";
import { content, dateTime, documentFields, httpUrl, language, media, nullableText, pagination, seo, slug, text } from "./contentSchemas";

export const courseLevel = z.enum(["beginner", "intermediate", "advanced"]);
export const order = z.number().int().min(1);
export const duration = z.number().int().min(0).nullish().transform(value => value ?? null);
const optionalSeo = seo.nullish().transform(value => value ?? null);
const technology = z.object({
    ...documentFields,
    name: text.min(1),
    slug,
    icon: media.nullish().transform(value => value ?? null),
    color: nullableText,
});

export const courseFields = z.object({
    ...documentFields,
    slug,
    cover: media.nullish().transform(value => value ?? null),
    technologies: z.array(technology).default([]),
    access: z.literal("free"),
    level: courseLevel.nullable(),
    repositoryUrl: httpUrl.nullish().transform(value => value ?? null),
    youtubeUrl: httpUrl.nullish().transform(value => value ?? null),
    isVisible: z.boolean(),
    isFeatured: z.boolean().default(false),
});
export const translationIdentity = z.object({
    title: text.min(1),
    language,
    translationDocumentId: text.min(1),
    translationPublishedAt: dateTime,
});
export const courseSummary = courseFields.pick({
    documentId: true, slug: true, cover: true, technologies: true, access: true, level: true, repositoryUrl: true, youtubeUrl: true,
}).extend({
    ...translationIdentity.shape,
    description: text,
    price: z.null(),
    currency: z.null(),
});
export const lessonIndex = z.object({
    documentId: text.min(1),
    slug,
    title: text.min(1),
    order,
    duration,
    isPreview: z.boolean(),
    canAccess: z.boolean(),
    description: nullableText,
    next: z.array(text.min(1)),
});
const courseIndex = z.array(z.object({
    documentId: text.min(1),
    slug,
    title: text.min(1),
    order,
    description: nullableText,
    lessons: z.array(lessonIndex),
}));
export const courseDetail = courseFields.extend({
    ...courseSummary.shape,
    content,
    objectives: z.array(text),
    requirements: z.array(text),
    seo: optionalSeo,
    index: courseIndex,
});
export const lessonFields = z.object({
    ...documentFields,
    youtubeUrl: httpUrl.nullish().transform(value => value ?? null),
    slug,
    order,
    isVisible: z.boolean(),
    isPreview: z.boolean(),
});
const lessonDetail = lessonFields.extend({
    ...translationIdentity.shape,
    description: text,
    duration,
    content,
    seo: optionalSeo,
});
export const coursePage = z.object({ data: z.array(courseSummary), meta: z.object({ pagination }) });
export const lessonView = z.object({
    course: courseSummary,
    lesson: lessonDetail,
    index: courseIndex,
    navigation: z.object({ previous: lessonIndex.nullable(), next: lessonIndex.nullable() }),
});
