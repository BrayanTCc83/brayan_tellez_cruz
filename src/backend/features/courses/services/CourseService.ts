import type { CourseModuleIndexModel, LessonViewData } from "../../../../common/models/CourseIndexModel";
import type { CourseSummaryModel, LocalizedCourseModel } from "../../../../common/models/CourseModel";
import type { LanguageModel } from "../../../../common/models/LanguageModel";
import type { RichContent } from "../../../../common/models/RichContentModel";
import type { SeoModel } from "../../../../common/models/SeoModel";
import { routeLanguageCode, type ContentLanguage } from "../../../../common/validations/contentSchemas";
import { resolveMedia } from "../../../common/utils/resolveMedia";
import { getStrapiApiUrl } from "../../../utils/StrapiFetch";
import { queryCourseDetail, queryCourseIndex, queryCoursePage, queryLesson } from "../queries/CourseQueries";

type Course = Awaited<ReturnType<typeof queryCoursePage>>["data"][number];
type IndexedCourse = NonNullable<Awaited<ReturnType<typeof queryCourseIndex>>>;

function selectTranslation<T extends { publishedAt: string | null; language: LanguageModel }>(
    translations: T[],
    lang: ContentLanguage,
) {
    const [translation, duplicate] = translations;
    if (!translation) {
        return null;
    }
    if (duplicate || !translation.publishedAt || !translation.language.isEnabled ||
        routeLanguageCode(translation.language.code) !== lang) {
        throw new Error("Unexpected course translation");
    }
    return { ...translation, publishedAt: translation.publishedAt };
}

function courseSummary(course: Course, lang: ContentLanguage, origin: string): CourseSummaryModel {
    const translation = selectTranslation(course.translations, lang);
    if (!translation || !course.publishedAt || !course.isVisible || course.access !== "free") {
        throw new Error("Unexpected course publication or access");
    }

    return {
        documentId: course.documentId,
        slug: course.slug,
        cover: resolveMedia(course.cover, origin),
        technologies: course.technologies.map(technology => ({ ...technology, icon: resolveMedia(technology.icon, origin) })),
        access: "free",
        level: course.level,
        price: null,
        currency: null,
        title: translation.title,
        description: translation.description,
        youtubeUrl: course.youtubeUrl,
        language: translation.language,
        translationDocumentId: translation.documentId,
        translationPublishedAt: translation.publishedAt,
    };
}

function compareOrder(a: { order: number; documentId: string }, b: { order: number; documentId: string }) {
    return a.order - b.order || a.documentId.localeCompare(b.documentId);
}

function makeIndex(course: IndexedCourse, lang: ContentLanguage): CourseModuleIndexModel[] {
    const slugs = new Set<string>();
    const modules = [...course.modules].sort(compareOrder).flatMap(module => {
        if (!module.publishedAt) {
            return [];
        }
        const translation = selectTranslation(module.translations, lang);
        if (!translation) {
            return [];
        }

        const lessons = [...module.lessons].sort(compareOrder).flatMap(lesson => {
            if (!lesson.publishedAt || !lesson.isVisible) {
                return [];
            }
            const lessonTranslation = selectTranslation(lesson.translations, lang);
            if (!lessonTranslation) {
                return [];
            }
            if (slugs.has(lesson.slug)) {
                throw new Error("Duplicate lesson slug within course");
            }
            slugs.add(lesson.slug);
            return [{
                documentId: lesson.documentId,
                slug: lesson.slug,
                title: lessonTranslation.title,
                order: lesson.order,
                duration: lessonTranslation.duration,
                description: lessonTranslation.description,
                youtubeUrl: lesson.youtubeUrl,
                next: lesson.next.map(target => target.documentId),
                isPreview: lesson.isPreview,
                canAccess: true,
            }];
        });

        return [{
            documentId: module.documentId,
            slug: module.slug,
            title: translation.title,
            description: translation.description,
            order: module.order,
            lessons,
        }];
    });

    const available = new Set(modules.flatMap(module => module.lessons.map(lesson => lesson.documentId)));
    return modules.map(module => ({
        ...module,
        lessons: module.lessons.map(lesson => ({
            ...lesson,
            next: [...new Set(lesson.next)].filter(target => target !== lesson.documentId && available.has(target)),
        })),
    }));
}

function normalizeContent(content: RichContent, origin: string): RichContent {
    return content.map(block => block.__component === "content.image"
        ? { ...block, image: resolveMedia(block.image, origin) }
        : block);
}

function normalizeSeo(seo: SeoModel | null, origin: string) {
    return seo && { ...seo, image: resolveMedia(seo.image, origin) };
}

export async function listCourses(lang: ContentLanguage, page: number, pageSize: number, search?: string) {
    const { data, meta } = await queryCoursePage(lang, page, pageSize, search);
    const origin = getStrapiApiUrl().origin;
    return { data: data.map(course => courseSummary(course, lang, origin)), meta };
}

export async function findCourse(lang: ContentLanguage, slug: string): Promise<LocalizedCourseModel | null> {
    const course = await queryCourseDetail(lang, slug);
    if (!course) {
        return null;
    }
    if (course.slug !== slug) {
        throw new Error("Unexpected course slug");
    }
    const translation = selectTranslation(course.translations, lang);
    if (!translation) {
        return null;
    }

    const origin = getStrapiApiUrl().origin;
    return {
        ...courseSummary(course, lang, origin),
        id: course.id,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
        publishedAt: course.publishedAt,
        repositoryUrl: course.repositoryUrl,
        isVisible: course.isVisible,
        isFeatured: course.isFeatured,
        content: normalizeContent(translation.content, origin),
        objectives: translation.objectives,
        requirements: translation.requirements,
        seo: normalizeSeo(translation.seo, origin),
        index: makeIndex(course, lang),
    };
}

export async function findLesson(lang: ContentLanguage, courseSlug: string, lessonSlug: string): Promise<LessonViewData | null> {
    const course = await queryCourseIndex(lang, courseSlug);
    if (!course) {
        return null;
    }
    if (course.slug !== courseSlug) {
        throw new Error("Unexpected course slug");
    }

    const origin = getStrapiApiUrl().origin;
    const summary = courseSummary(course, lang, origin);
    const index = makeIndex(course, lang);
    const lessons = index.flatMap(module => module.lessons);
    const position = lessons.findIndex(lesson => lesson.slug === lessonSlug);
    const entry = lessons[position];
    if (!entry?.canAccess) {
        return null;
    }

    const lesson = await queryLesson(lang, course.documentId, entry.documentId);
    if (!lesson) {
        return null;
    }
    if (!lesson.isVisible || !lesson.publishedAt || lesson.documentId !== entry.documentId || lesson.slug !== lessonSlug) {
        throw new Error("Unexpected lesson publication or identity");
    }
    const translation = selectTranslation(lesson.translations, lang);
    if (!translation) {
        return null;
    }

    return {
        course: summary,
        lesson: {
            id: lesson.id,
            documentId: lesson.documentId,
            createdAt: lesson.createdAt,
            updatedAt: lesson.updatedAt,
            publishedAt: lesson.publishedAt,
            slug: lesson.slug,
            order: lesson.order,
            isVisible: lesson.isVisible,
            isPreview: lesson.isPreview,
            title: translation.title,
            description: translation.description,
            youtubeUrl: lesson.youtubeUrl,
            duration: translation.duration,
            language: translation.language,
            translationDocumentId: translation.documentId,
            translationPublishedAt: translation.publishedAt,
            content: normalizeContent(translation.content, origin),
            seo: normalizeSeo(translation.seo, origin),
        },
        index,
        navigation: { previous: lessons[position - 1] ?? null, next: lessons[position + 1] ?? null },
    };
}
