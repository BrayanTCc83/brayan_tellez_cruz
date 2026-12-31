import { z } from "zod";
import { strapiRichContent } from "../../../common/validations/StrapiRichContent";
import { contentLanguage as projectLanguage, dateTime, documentFields, httpUrl, language, media, nullableText, page as projectPage, pagination, seo, slug as projectSlug, text } from "../../../../common/validations/contentSchemas";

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
    language,
    title: text.min(1),
    subtitle: nullableText,
    description: text.nullish().transform(value => value ?? ""),
});
const translationDetail = translationSummary.extend({
    objectives: text.nullish(),
    objetives: text.nullish(),
    content: strapiRichContent.nullish().transform(value => value ?? []),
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
    requireLegalAdvice: z.transform( value => Boolean(value) ),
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
