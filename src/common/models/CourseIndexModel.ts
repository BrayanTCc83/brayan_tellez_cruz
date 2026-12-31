import type { CourseSummaryModel } from "./CourseModel";
import type { LocalizedLessonModel } from "./LessonModel";

export interface LessonIndexModel {
    documentId: string;
    slug: string;
    title: string;
    order: number;
    duration: number | null;
    description: string | null;
    next: string[];
    isPreview: boolean;
    canAccess: boolean;
}

export interface CourseModuleIndexModel {
    documentId: string;
    slug: string;
    title: string;
    order: number;
    description: string | null;
    lessons: LessonIndexModel[];
}

export interface LessonNavigationModel {
    previous: LessonIndexModel | null;
    next: LessonIndexModel | null;
}

export interface LessonViewData {
    course: CourseSummaryModel;
    lesson: LocalizedLessonModel;
    index: CourseModuleIndexModel[];
    navigation: LessonNavigationModel;
}
