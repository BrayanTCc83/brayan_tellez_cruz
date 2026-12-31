import { z } from "zod";
import { dateTime, seo, text } from "../../../../common/validations/contentSchemas";
import { reviewFields, reviewPage, reviewSummary } from "../../../../common/validations/reviewSchemas";
import { strapiRichContent } from "../../../common/validations/StrapiRichContent";

const summary = reviewSummary.pick({ title: true, description: true, language: true }).extend({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
    containSpoilers: z.boolean().nullish(),
    containsSpoilers: z.boolean().nullish(),
});

const detail = summary.extend({
    content: strapiRichContent,
    seo: seo.nullish().transform(value => value ?? null),
});

const parent = reviewFields.extend({
    rating: z.number().int().min(1).max(10).nullish().transform(value => value ?? null),
    translations: z.array(summary),
});

export const strapiReviewPage = reviewPage.extend({ data: z.array(parent) });
export const strapiReviewDetail = z.object({ data: z.array(parent.extend({ translations: z.array(detail) })).max(1) });
