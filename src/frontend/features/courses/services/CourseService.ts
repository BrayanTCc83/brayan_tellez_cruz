import type { LanguageModel } from "../../../../common/models/LanguageModel";
import { courseDetail, coursePage, lessonView } from "../../../../common/validations/courseSchemas";
import { routeLanguageCode } from "../../../../common/validations/contentSchemas";
import { CatalogRequestError, getCatalog } from "../../../common/services/CatalogService";

function matchesLanguage(language: LanguageModel, lang: string | undefined) {
    return language.isEnabled && routeLanguageCode(language.code) === lang;
}

export async function getCourses(url: URL, lang: string | undefined) {
    const result = await getCatalog(url, lang, "learn", coursePage);
    if (result.data.some(course => !matchesLanguage(course.language, lang))) {
        throw new CatalogRequestError(502);
    }
    return result;
}

export async function getCourse(url: URL, lang: string | undefined, slug: string | undefined) {
    const course = await getCatalog(url, lang, "learn", courseDetail, { slug });
    if (!course.isVisible || !course.publishedAt || course.slug !== slug || !matchesLanguage(course.language, lang)) {
        throw new CatalogRequestError(502);
    }
    return course;
}

export async function getLesson(url: URL, lang: string | undefined, slug: string | undefined, lesson: string | undefined) {
    if (!lesson) {
        throw new CatalogRequestError(404);
    }
    const result = await getCatalog(url, lang, "learn", lessonView, { slug, lesson });
    if (result.course.slug !== slug || result.lesson.slug !== lesson || !result.lesson.isVisible ||
        !result.lesson.publishedAt || !matchesLanguage(result.course.language, lang) ||
        !matchesLanguage(result.lesson.language, lang)) {
        throw new CatalogRequestError(502);
    }
    return result;
}
