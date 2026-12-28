import { z } from "zod";
import { content, contentLanguage as projectLanguage, dateTime, documentFields, httpUrl, languageIdentity as language, media, nullableText, page as projectPage, pagination, seo, slug as projectSlug, text } from "../../../../common/validations/contentSchemas";

export { projectLanguage, projectPage, projectSlug };
export const projectPageSize = 24;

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
export const strapiProjectPage = z.object({
    data: z.array(strapiProjectSummary),
    meta: z.object({ pagination }),
});
export const localizedProjectPage = strapiProjectPage.extend({ data: z.array(localizedProjectCard) });
