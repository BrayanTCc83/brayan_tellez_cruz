import type { CourseModuleIndexModel } from "./CourseIndexModel";
import type { LocalizedIdentity } from "./LanguageModel";
import type { MediaModel } from "./MediaModel";
import type { RichContent } from "./RichContentModel";
import type { SeoModel } from "./SeoModel";
import type { StrapiModel } from "./StrapiModel";
import type { TechnologyModel } from "./TechnologyModel";

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export interface LocalizedCourseModel extends StrapiModel, LocalizedIdentity {
    slug: string;
    cover: MediaModel | null;
    technologies: TechnologyModel[];
    access: "free";
    level: CourseLevel | null;
    price: null;
    currency: null;
    repositoryUrl: string | null;
    isVisible: boolean;
    isFeatured: boolean;
    title: string;
    description: string;
    content: RichContent;
    objectives: string[];
    requirements: string[];
    seo: SeoModel | null;
    index: CourseModuleIndexModel[];
    youtubeUrl: string | null;
}

export type CourseSummaryModel = Pick<
    LocalizedCourseModel,
    "documentId" | "slug" | "cover" | "technologies" | "access" | "level" |
    "price" | "currency" | "title" | "description" | "language" |
    "translationDocumentId" | "translationPublishedAt" | "youtubeUrl"
>;
