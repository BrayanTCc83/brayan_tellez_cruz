import { z } from "zod";
import { book } from "./bookSchemas";
import { content, dateTime, documentFields, language, pagination, seo, slug, text } from "./contentSchemas";

export const reviewFields = z.object({
    ...documentFields,
    slug,
    book,
    rating: z.number().min(1).max(5).nullable(),
    readingDate: z.iso.date().nullish().transform(value => value ?? null),
    isVisible: z.boolean(),
    isFeatured: z.boolean().default(false),
});

export const reviewSummary = reviewFields.pick({
    documentId: true,
    slug: true,
    book: true,
    rating: true,
    readingDate: true,
}).extend({
    title: text.min(1),
    description: text,
    containsSpoilers: z.boolean(),
    language,
    translationDocumentId: text.min(1),
    translationPublishedAt: dateTime,
});
export const reviewDetail = reviewFields.extend({
    ...reviewSummary.shape,
    content,
    seo: seo.nullish().transform(value => value ?? null),
});
export const reviewPage = z.object({ data: z.array(reviewSummary), meta: z.object({ pagination }) });
