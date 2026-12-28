import { z } from "zod";
import { SPANISH, ENGLISH, CHINESE } from "../../../../utils/langs";

export const projectLanguage = z.enum([SPANISH, ENGLISH, CHINESE]);
export const projectSlug = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
export const projectPageSize = 24;
export const projectPage = z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER);

const text = z.string();
const nullableText = text.nullish().transform(value => value ?? null);
const dateTime = z.iso.datetime({ offset: true });
const httpUrl = z.url({ protocol: /^https?$/ });
const mediaUrl = z.union([httpUrl, z.string().regex(/^\/(?![\/\\])[^\\]*$/)]);
const documentFields = {
    id: z.number().int(),
    documentId: text.min(1),
    createdAt: dateTime,
    updatedAt: dateTime,
    publishedAt: dateTime.nullable().optional(),
};
const language = z.object({ code: projectLanguage, isEnabled: z.boolean() });
const mediaFormat = z.object({
    url: mediaUrl,
    width: z.number(),
    height: z.number(),
    size: z.number(),
    mime: text,
    ext: text,
});
const media = z.object({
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
const technology = z.object({
    ...documentFields,
    name: text,
    slug: projectSlug,
    icon: media.nullish().transform(value => value ?? null),
    color: nullableText,
});
const client = z.object({
    ...documentFields,
    name: text,
    slug: projectSlug,
    logo: media.nullish().transform(value => value ?? null),
    website: httpUrl.nullish().transform(value => value ?? null),
});
const id = z.number().int();
const marks = z.array(z.enum(["bold", "italic", "underline", "strikethrough", "code"]));
const inlineText = z.object({ text, marks });
const inline = z.array(z.discriminatedUnion("type", [
    inlineText.extend({ type: z.literal("text") }),
    z.object({ type: z.literal("link"), url: httpUrl, children: z.array(inlineText) }),
]));
const content = z.array(z.discriminatedUnion("__component", [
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
const seo = z.object({ id, title: nullableText, description: nullableText, keywords: z.array(text).default([]), image: media.nullish().transform(value => value ?? null) });
const translationSummary = z.object({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
    title: text.min(1),
    subtitle: nullableText,
    description: text.nullish().transform(value => value ?? ""),
});
const blockMarks = ["bold", "italic", "underline", "strikethrough", "code"] as const;
const blocksParagraph = z.object({
    type: z.literal("paragraph"),
    children: z.array(z.object({
        type: z.literal("text"),
        text,
        bold: z.boolean().optional(),
        italic: z.boolean().optional(),
        underline: z.boolean().optional(),
        strikethrough: z.boolean().optional(),
        code: z.boolean().optional(),
    })),
});
const projectContent = z.union([
    content,
    z.array(blocksParagraph).transform(blocks => blocks.map((block, index) => ({
        id: index + 1,
        __component: "content.paragraph" as const,
        content: block.children.map(child => ({
            type: child.type,
            text: child.text,
            marks: blockMarks.filter(mark => child[mark]),
        })),
    }))),
]);
const translationDetail = translationSummary.extend({
    objectives: text.nullish(),
    objetives: text.nullish(),
    content: projectContent.nullish().transform(value => value ?? []),
    seo: seo.nullish().transform(value => value ?? null),
});
const parentSummary = z.object({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
    slug: projectSlug,
    cover: media.nullish().transform(value => value ?? null),
    images: z.array(media).nullish().transform(value => value ?? []),
    technologies: z.array(technology).nullish().transform(value => value ?? []),
    realizationDate: z.iso.date().nullish().transform(value => value ?? null),
    isFeatured: z.boolean().default(false),
    isVisible: z.boolean(),
    requireLegalAdvice: z.boolean(),
});
const parentDetail = parentSummary.extend({
    ...documentFields,
    clients: z.array(client).nullish().transform(value => value ?? []),
    repositoryUrl: httpUrl.nullish().transform(value => value ?? null),
    projectUrl: httpUrl.nullish().transform(value => value ?? null),
    isPublic: z.boolean().default(false),
});
const localizedIdentity = translationSummary.pick({
    title: true,
    subtitle: true,
    description: true,
}).extend({ language, translationDocumentId: text.min(1), translationPublishedAt: dateTime });

export const strapiProjectSummary = parentSummary.extend({ translations: z.array(translationSummary).nullish().transform(value => value ?? []) });
export const strapiProjectDetail = parentDetail.extend({ translations: z.array(translationDetail).nullish().transform(value => value ?? []) });
export const localizedProjectCard = parentSummary.omit({ publishedAt: true, isVisible: true }).extend(localizedIdentity.shape);
export const localizedProjectDetail = parentDetail.extend(localizedIdentity.shape).extend(
    { ...translationDetail.pick({ content: true, seo: true }).shape, objectives: text },
);
const pagination = z.object({
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
    pageCount: z.number().int().min(0),
    total: z.number().int().min(0),
});
export const strapiProjectPage = z.object({
    data: z.array(strapiProjectSummary),
    meta: z.object({ pagination }),
});
export const localizedProjectPage = strapiProjectPage.extend({ data: z.array(localizedProjectCard) });
