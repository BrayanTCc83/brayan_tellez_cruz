import { translationFilter } from "../../../common/queries/Translation";
import { z } from "zod";
import type { ContentLanguage } from "../../../../common/validations/contentSchemas";
import { buildGetEndpoint, readStrapiJson, strapiFetch, type StrapiQuery } from "../../../utils/StrapiFetch";
import { strapiCourseDetail, strapiCourseIndex, strapiCoursePage, strapiLessonDetail } from "../validations/CoursePayload";

const published = { publishedAt: { $notNull: true } };
const visible = { ...published, isVisible: { $eq: true } };
const freeCourse = { ...visible, access: { $eq: "free" } };
const lessonFields = ["slug", "order", "isVisible", "isPreview", "createdAt", "updatedAt", "publishedAt"];
const translations = ["title", "publishedAt"];
const byOrder = ["order:asc", "documentId:asc"];
const coursePopulate = { cover: true, technologies: { populate: { icon: true } } };
const seo = { populate: { image: true } };
const invalidQuery = z.object({ error: z.object({ message: z.string() }) });
class LessonNextUnavailable extends Error {}
const dynamicZone = {
    on: {
        "content.heading": true,
        "content.paragraph": true,
        "content.image": { populate: { image: true } },
        "content.video": true,
        "content.code": true,
        "content.table": true,
        "content.list": true,
        "content.quote": true,
        "content.callout": true,
    },
};

function localized(lang: ContentLanguage, fields?: string[], includeContent = false): StrapiQuery {
    return {
        ...(fields && { fields }),
        filters: translationFilter(lang),
        populate: { language: true, ...(includeContent && { seo }) },
    };
}

async function request(resource: "courses" | "lessons", query: StrapiQuery): Promise<unknown> {
    const response = await strapiFetch({
        endpoint: buildGetEndpoint(resource, { ...query, status: "published" }),
    });
    if (!response.ok) {
        if (response.status === 400 && resource === "courses") {
            const body = invalidQuery.safeParse(await response.json().catch(() => null));
            if (body.success && body.data.error.message === "Invalid key next at modules.lessons") {
                throw new LessonNextUnavailable();
            }
        }
        throw new Error(`Strapi ${resource} request failed with status ${response.status}`);
    }
    return readStrapiJson(response);
}

async function detail<T>(
    resource: "courses" | "lessons",
    query: StrapiQuery,
    translation: StrapiQuery,
    schema: z.ZodType<T>,
): Promise<T> {
    const payload = await request(resource, query);
    const first = schema.safeParse(payload);
    if (first.success) {
        return first.data;
    }
    if (!first.error.issues.some(issue => issue.path.at(-1) === "content")) {
        throw first.error;
    }

    // Blocks arrive as a scalar. Dynamic Zones require per-component population.
    return schema.parse(await request(resource, {
        ...query,
        populate: {
            ...query.populate,
            translations: { ...translation, populate: { ...translation.populate, content: dynamicZone } },
        },
    }));
}

export async function queryCoursePage(lang: ContentLanguage, page: number, pageSize: number, search?: string) {
    const translation = translationFilter(lang, search);
    return strapiCoursePage.parse(await request("courses", {
        pagination: { page, pageSize },
        filters: { $and: [freeCourse, { translations: translation }] },
        sort: ["isFeatured:desc", "publishedAt:desc", "documentId:asc"],
        populate: {
            ...coursePopulate,
            translations: { ...localized(lang, [...translations, "description"]), filters: translation },
        },
    }));
}

function courseQuery(lang: ContentLanguage, slug: string, translation: StrapiQuery, includeNext = false): StrapiQuery {
    return {
        pagination: { page: 1, pageSize: 1 },
        filters: { $and: [freeCourse, { slug: { $eq: slug } }, { translations: translationFilter(lang) }] },
        populate: {
            ...coursePopulate,
            translations: translation,
            modules: {
                filters: published,
                sort: byOrder,
                populate: {
                    translations: localized(lang, [...translations, "description"]),
                    lessons: {
                        fields: lessonFields,
                        filters: visible,
                        sort: byOrder,
                        populate: {
                            translations: localized(lang, [...translations, "duration", "description"]),
                            ...(includeNext && { next: { fields: ["slug"] } }),
                        },
                    },
                },
            },
        },
    };
}

export async function queryCourseIndex(lang: ContentLanguage, slug: string) {
    const query = courseQuery(lang, slug, localized(lang, [...translations, "description"]));
    return strapiCourseIndex.parse(await request("courses", query)).data[0];
}

export async function queryCourseDetail(lang: ContentLanguage, slug: string) {
    const translation = localized(lang, undefined, true);
    try {
        return (await detail("courses", courseQuery(lang, slug, translation, true), translation, strapiCourseDetail)).data[0];
    } catch (error) {
        if (!(error instanceof LessonNextUnavailable)) {
            throw error;
        }
        return (await detail("courses", courseQuery(lang, slug, translation), translation, strapiCourseDetail)).data[0];
    }
}

export async function queryLesson(lang: ContentLanguage, courseDocumentId: string, lessonDocumentId: string) {
    const translation = localized(lang, undefined, true);
    const query: StrapiQuery = {
        pagination: { page: 1, pageSize: 1 },
        filters: {
            $and: [
                visible,
                { documentId: { $eq: lessonDocumentId } },
                { translations: translationFilter(lang) },
                {
                    course_module: {
                        ...published,
                        translations: translationFilter(lang),
                        course: {
                            ...freeCourse,
                            documentId: { $eq: courseDocumentId },
                            translations: translationFilter(lang),
                        },
                    },
                },
            ],
        },
        populate: { translations: translation },
    };
    return (await detail("lessons", query, translation, strapiLessonDetail)).data[0];
}
