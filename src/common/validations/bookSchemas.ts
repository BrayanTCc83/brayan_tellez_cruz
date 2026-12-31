import { z } from "zod";
import { documentFields, httpUrl, language, media, nullableText, pagination, slug, text } from "./contentSchemas";

const optionalMedia = media.nullish().transform(value => value ?? null);
const author = z.object({
    ...documentFields,
    name: text.min(1),
    slug,
    photo: optionalMedia,
    website: httpUrl.nullish().transform(value => value ?? null),
});
const genre = z.object({
    ...documentFields,
    title: text.min(1),
    description: nullableText,
});

export const book = z.object({
    ...documentFields,
    title: text.min(1),
    originalTitle: nullableText,
    slug,
    authors: z.array(author).default([]),
    cover: optionalMedia,
    isbn: nullableText,
    publisher: nullableText,
    publicationYear: z.number().int().nullish().transform(value => value ?? null),
    pages: z.number().int().positive().nullish().transform(value => value ?? null),
    language,
    genres: z.array(genre).default([]),
});
export const bookPage = z.object({ data: z.array(book), meta: z.object({ pagination }) });
