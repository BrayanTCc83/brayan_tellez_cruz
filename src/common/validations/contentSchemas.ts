import { z } from "zod";
import { SPANISH, ENGLISH, CHINESE } from "../models/LanguageModel";

export const contentLanguage = z.enum([SPANISH, ENGLISH, CHINESE]);
export type ContentLanguage = z.infer<typeof contentLanguage>;
export const slug = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
export const searchText = z.string().min(1).max(50).regex(/^[\p{L}\p{N} ]+$/u);
export const page = z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER);

export const text = z.string();
export const nullableText = text.nullish().transform(value => value ?? null);
export const dateTime = z.iso.datetime({ offset: true });
export const httpUrl = z.url({ protocol: /^https?$/ });
export const contentLink = z.union([httpUrl, z.string().regex(/^\/(?![\/\\])[^\\\u0000-\u001f\u007f]*$/)]);
const mediaUrl = z.union([httpUrl, z.string().regex(/^\/(?![\/\\])[^\\]*$/)]);
export const documentFields = {
    id: z.number().int(),
    documentId: text.min(1),
    createdAt: dateTime,
    updatedAt: dateTime,
    publishedAt: dateTime.nullable().optional(),
};
const mediaFormat = z.object({
    url: mediaUrl,
    width: z.number(),
    height: z.number(),
    size: z.number(),
    mime: text,
    ext: text,
});
export const media = z.object({
    id: z.number().int(),
    documentId: text.optional(),
    name: text,
    alternativeText: nullableText,
    caption: nullableText,
    width: z.number().nullable(),
    height: z.number().nullable(),
    url: mediaUrl,
    mime: text,
    ext: text,
    size: z.number(),
    formats: z.record(text, mediaFormat).nullish(),
});
const id = z.number().int();
const marks = z.array(z.enum(["bold", "italic", "underline", "strikethrough", "code"]));
const inlineText = z.object({ text, marks });
const inline = z.array(z.discriminatedUnion("type", [
    inlineText.extend({ type: z.literal("text") }),
    z.object({ type: z.literal("link"), url: contentLink, children: z.array(inlineText) }),
]));
export const content = z.array(z.discriminatedUnion("__component", [
    z.object({ id, __component: z.literal("content.heading"), level: z.literal([2, 3, 4, 5, 6]), text }),
    z.object({ id, __component: z.literal("content.paragraph"), content: inline }),
    z.object({ id, __component: z.literal("content.image"), image: media, alt: nullableText, caption: nullableText }),
    z.object({ id, __component: z.literal("content.video"), url: httpUrl, caption: nullableText }),
    z.object({ id, __component: z.literal("content.code"), language: text, code: text, filename: nullableText }),
    z.object({
        id,
        __component: z.literal("content.table"),
        headers: z.array(text),
        rows: z.array(z.array(text)),
        caption: nullableText,
    }).refine(({ headers, rows }) => rows.every(row => row.length === headers.length)),
    z.object({ id, __component: z.literal("content.list"), ordered: z.boolean(), items: z.array(inline) }),
    z.object({ id, __component: z.literal("content.quote"), content: inline, attribution: nullableText }),
    z.object({ id, __component: z.literal("content.callout"), variant: z.enum(["info", "warning", "tip"]), title: nullableText, content: inline }),
]));
export const seo = z.object({
    id,
    title: nullableText,
    description: nullableText,
    keywords: z.union([z.array(text), text]).nullish().transform(value =>
        typeof value === "string" ? value.split(/[,;\r\n]+/).map(keyword => keyword.trim()).filter(Boolean) : value ?? [],
    ),
    image: media.nullish().transform(value => value ?? null),
});
export const pagination = z.object({
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
    pageCount: z.number().int().min(0),
    total: z.number().int().min(0),
});

export const language = z.object({
    ...documentFields,
    code: text.min(1),
    name: text,
    nativeName: text,
    isEnabled: z.boolean(),
});

export function routeLanguageCode(code: string): string {
    return code.toLowerCase().split("-")[0];
}
