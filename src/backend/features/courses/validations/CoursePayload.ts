import { z } from "zod";
import { dateTime, documentFields, nullableText, seo, slug, text } from "../../../../common/validations/contentSchemas";
import { courseFields, courseLevel, coursePage, duration, lessonFields, order, translationIdentity } from "../../../../common/validations/courseSchemas";
import { strapiRichContent } from "../../../common/validations/StrapiRichContent";

const translation = translationIdentity.pick({ title: true, language: true }).extend({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
});
const courseTranslation = translation.extend({ description: text });
const lessonTranslation = translation.extend({ duration, description: nullableText });
const lessonReference = z.object({ documentId: text.min(1) });
const lessonNext = z.union([lessonReference, z.array(lessonReference)]).nullish()
    .transform(value => value ? Array.isArray(value) ? value : [value] : []);
const optionalSeo = seo.nullish().transform(value => value ?? null);
const editorialList = z.union([z.array(text), text]).nullish().transform(value => {
    const lines = typeof value === "string" ? value.split(/\r?\n/) : value ?? [];
    return lines.map(line => line.trim()).filter(Boolean);
});

const course = courseFields.extend({
    level: z.union([courseLevel, z.literal("begginer")]).nullish().transform(value => value === "begginer" ? "beginner" : value ?? null),
    translations: z.array(courseTranslation),
});
const strapiLessonFields = lessonFields.extend({ isPreview: z.boolean().nullish().transform(value => value ?? false) });
const moduleIndex = z.object({
    ...documentFields,
    slug,
    order,
    translations: z.array(translation.extend({ description: nullableText })),
    lessons: z.array(strapiLessonFields.extend({ translations: z.array(lessonTranslation), next: lessonNext })),
});
const courseWithIndex = course.extend({ modules: z.array(moduleIndex) });

export const strapiCoursePage = coursePage.extend({ data: z.array(course) });
export const strapiCourseIndex = z.object({ data: z.array(courseWithIndex).max(1) });
export const strapiCourseDetail = z.object({
    data: z.array(courseWithIndex.extend({
        translations: z.array(courseTranslation.extend({
            content: strapiRichContent,
            objectives: editorialList,
            requirements: editorialList,
            seo: optionalSeo,
        })),
    })).max(1),
});
export const strapiLessonDetail = z.object({
    data: z.array(strapiLessonFields.extend({
        translations: z.array(lessonTranslation.extend({
            description: text,
            content: strapiRichContent,
            seo: optionalSeo,
        })),
    })).max(1),
});
