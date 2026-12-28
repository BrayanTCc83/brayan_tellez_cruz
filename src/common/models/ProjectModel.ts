import type { ClientModel } from "./ClientModel";
import type { LocalizedIdentity } from "./LanguageModel";
import type { MediaModel } from "./MediaModel";
import type { ProjectTranslationModel } from "./ProjectTranslationModel";
import type { RichContent } from "./RichContentModel";
import type { SeoModel } from "./SeoModel";
import type { StrapiModel } from "./StrapiModel";
import type { TechnologyModel } from "./TechnologyModel";

export interface ProjectModel extends StrapiModel {
    slug: string;
    cover: MediaModel;
    images: MediaModel[];
    technologies: TechnologyModel[];
    clients: ClientModel[];
    repositoryUrl: string | null;
    projectUrl: string | null;
    realizationDate: string | null;
    isPublic: boolean;
    isFeatured: boolean;
    isVisible: boolean;
    requireLegalAdvice: boolean;
    translations: ProjectTranslationModel[];
}

export interface LocalizedProjectModel extends
    Omit<ProjectModel, "translations" | "cover">,
    Omit<LocalizedIdentity, "language"> {
    cover: MediaModel | null;
    language: Pick<LocalizedIdentity["language"], "code" | "isEnabled">;
    title: string;
    subtitle: string | null;
    description: string;
    content: RichContent;
    objectives: string;
    seo: SeoModel | null;
}

export type ProjectSummaryModel = Pick<
    LocalizedProjectModel,
    "documentId" | "slug" | "title" | "subtitle" | "description" |
    "cover" | "technologies" | "realizationDate" | "language" |
    "translationDocumentId" | "translationPublishedAt" | "isFeatured" | "requireLegalAdvice"
>;