import { z } from "zod";
import { dateTime, pagination, seo, text } from "../../../../common/validations/contentSchemas";
import {
    projectDetailFields,
    projectSummaryFields,
    projectTranslationFields,
} from "../../../../common/validations/projectSchemas";
import { strapiRichContent } from "../../../common/validations/StrapiRichContent";

const translationSummary = projectTranslationFields.extend({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
});
const translationDetail = translationSummary.extend({
    objectives: text.nullish(),
    objetives: text.nullish(),
    content: strapiRichContent.nullish().transform(value => value ?? []),
    seo: seo.nullish().transform(value => value ?? null),
});
const legalAdvice = z.transform(value => Boolean(value));

export const strapiProjectSummary = projectSummaryFields.extend({
    requireLegalAdvice: legalAdvice,
    translations: z.array(translationSummary).nullish().transform(value => value ?? []),
});
export const strapiProjectDetail = projectDetailFields.extend({
    requireLegalAdvice: legalAdvice,
    translations: z.array(translationDetail).nullish().transform(value => value ?? []),
});
export const strapiProjectPage = z.object({
    data: z.array(strapiProjectSummary),
    meta: z.object({ pagination }),
});
