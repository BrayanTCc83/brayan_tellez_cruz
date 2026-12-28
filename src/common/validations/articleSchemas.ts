import { z } from "zod";
import { content, dateTime, documentFields, media, pagination, seo, slug, text } from "./contentSchemas";

export const articleLanguage = z.object({
    ...documentFields,
    code: text.min(1),
    name: text,
    nativeName: text,
    isEnabled: z.boolean(),
});
export const articleTranslationFields = z.object({
    title: text.min(1),
    description: text,
    readingTime: z.number().int().min(1),
    language: articleLanguage,
});
export const articleFields = z.object({
    ...documentFields,
    slug,
    cover: media.nullish().transform(value => value ?? null),
    isVisible: z.boolean(),
    isFeatured: z.boolean().default(false),
});
export const articleSummary = articleTranslationFields.extend({
    slug,
    documentId: text.min(1),
    cover: articleFields.shape.cover,
    translationDocumentId: text.min(1),
    translationPublishedAt: dateTime,
});
export const articleDetail = articleFields.extend({
    ...articleSummary.shape,
    content,
    seo: seo.nullish().transform(value => value ?? null),
});
export const articlePage = z.object({
    data: z.array(articleSummary),
    meta: z.object({ pagination }),
});

export function articleRouteLanguage(code: string): string {
    return code.toLowerCase().split("-")[0];
}
