import { z } from "zod";
import { strapiRichContent } from "../../../common/validations/StrapiRichContent";
import { articleFields, articlePage, articleTranslationFields } from "../../../../common/validations/articleSchemas";
import { dateTime, seo, text } from "../../../../common/validations/contentSchemas";

const translationSummary = articleTranslationFields.extend({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
});
const translationDetail = translationSummary.extend({
    content: strapiRichContent,
    seo: seo.nullish().transform(value => value ?? null),
});
const parent = articleFields.extend({ translations: z.array(translationSummary) });
export const strapiArticlePage = articlePage.extend({ data: z.array(parent) });
export const strapiArticleDetail = z.object({
    data: z.array(parent.extend({ translations: z.array(translationDetail) })).max(1),
});
