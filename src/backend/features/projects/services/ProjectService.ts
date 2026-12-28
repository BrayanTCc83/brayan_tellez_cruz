import type { z } from "zod";
import type { MediaModel } from "../../../../common/models/MediaModel";
import type { LocalizedProjectModel, ProjectSummaryModel } from "../../../../common/models/ProjectModel";
import { SPANISH } from "../../../../utils/langs";
import type { IProject } from "../../../../interface/LangSupport";
import { queryProjectDetail, queryProjectPage } from "../queries/ProjectQueries";
import type { strapiProjectSummary } from "../validations/projectSchemas";

type ProjectSummary = z.infer<typeof strapiProjectSummary>;
export type ProjectCard = ProjectSummaryModel & { images: MediaModel[] };

function resolveMedia<T extends MediaModel | null>(media: T, origin: string): T;
function resolveMedia(media: MediaModel | null, origin: string): MediaModel | null {
    if (!media) {
        return null;
    }

    const formats = media.formats && Object.fromEntries(
        Object.entries(media.formats).map(([name, format]) => [
            name,
            { ...format, url: new URL(format.url, origin).href },
        ]),
    );
    return { ...media, url: new URL(media.url, origin).href, formats };
}

function normalizeMedia(project: Pick<ProjectSummary, "cover" | "images" | "technologies">, origin: string) {
    return {
        cover: resolveMedia(project.cover ?? project.images[0] ?? null, origin),
        images: project.images.map(image => resolveMedia(image, origin)),
        technologies: project.technologies.map(technology => ({
            ...technology, icon: resolveMedia(technology.icon, origin),
        })),
    };
}

function selectTranslation<T extends ProjectSummary["translations"][number]>(
    project: { isVisible: boolean; publishedAt?: string | null; translations: T[] },
) {
    const [translation, duplicate] = project.translations;
    if (
        !project.isVisible || !project.publishedAt || !translation?.publishedAt ||
        duplicate
    ) {
        throw new Error("Unexpected project publication or translation");
    }

    const identity = {
        translationDocumentId: translation.documentId,
        translationPublishedAt: translation.publishedAt,
        language: { code: SPANISH, isEnabled: true },
        title: translation.title,
        subtitle: translation.subtitle,
        description: translation.description,
    };
    return { translation, identity };
}

export async function listProjects(lang: string, page: number, pageSize: number, search?: string) {
    // The current CMS exposes untagged project translations in Spanish only.
    if (lang !== SPANISH) {
        return { data: [], meta: { pagination: { page, pageSize, pageCount: 0, total: 0 } } };
    }

    const { result, origin } = await queryProjectPage(page, pageSize, search);

    const data = result.data.map((project): ProjectCard => ({
        documentId: project.documentId,
        slug: project.slug,
        realizationDate: project.realizationDate,
        isFeatured: project.isFeatured,
        requireLegalAdvice: project.requireLegalAdvice,
        ...normalizeMedia(project, origin),
        ...selectTranslation(project).identity,
    }));
    return { data, meta: result.meta };
}

export async function findProject(lang: string, slug?: string): Promise<LocalizedProjectModel | null> {
    if (lang !== SPANISH) {
        return null;
    }

    const criteria = slug ? { slug: { $eq: slug } } : { isFeatured: { $eq: true } };
    const { projects, origin } = await queryProjectDetail(criteria);
    const [project] = projects;
    if (!project) {
        return null;
    }

    if (slug ? project.slug !== slug : !project.isFeatured) {
        throw new Error("Unexpected project selection");
    }

    const { translation, identity } = selectTranslation(project);
    const { translations, ...parent } = project;

    return {
        ...parent,
        ...normalizeMedia(project, origin),
        ...identity,
        repositoryUrl: project.isPublic ? project.repositoryUrl : null,
        projectUrl: project.isPublic ? project.projectUrl : null,
        clients: project.clients.map(client => ({ ...client, logo: resolveMedia(client.logo, origin) })),
        objectives: translation.objectives ?? translation.objetives ?? "",
        seo: translation.seo && { ...translation.seo, image: resolveMedia(translation.seo.image, origin) },
        content: translation.content.map(block => block.__component === "content.image"
            ? { ...block, image: resolveMedia(block.image, origin) }
            : block),
    };
}

export function toLegacyProject(project: ProjectCard | LocalizedProjectModel): IProject {
    return {
        id: project.slug,
        name: project.title,
        subname: project.subtitle ?? "",
        description: [project.description],
        technologies: project.technologies.map(technology => technology.slug),
        cover: project.cover?.name ?? "",
        date: project.realizationDate ?? undefined,
        ...("repositoryUrl" in project && {
            urlgit: project.repositoryUrl ?? undefined,
            urlweb: project.projectUrl ?? undefined,
        }),
    };
}
