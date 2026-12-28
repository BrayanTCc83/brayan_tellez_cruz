import { z } from "zod";
import Config from "../../../../common/config/Config";
import type { LocalizedProjectModel } from "../../../../common/models/ProjectModel";
import type { ILangSupport, IProject } from "../../../../interface/LangSupport";
import {
    localizedProjectDetail,
    localizedProjectPage,
    projectLanguage,
    projectSlug,
} from "../../../../backend/features/projects/validations/projectSchemas";

export class ProjectRequestError extends Error {
    constructor(public readonly status: number) {
        super("Project content is unavailable.");
    }
}

async function requestProject<T>(origin: string, path: string, schema: z.ZodType<T>): Promise<T> {
    try {
        const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(12000) });
        if (!response.ok) {
            throw new ProjectRequestError(response.status);
        }
        return schema.parse(await response.json());
    } catch (error) {
        throw error instanceof ProjectRequestError ? error : new ProjectRequestError(502);
    }
}

function validateLanguage(lang: string | undefined) {
    const result = projectLanguage.safeParse(lang);
    if (!result.success) {
        throw new ProjectRequestError(404);
    }
    return result.data;
}

export async function GetAllProjects(origin: string, requestedLanguage: string | undefined, page: string | null) {
    const lang = validateLanguage(requestedLanguage);
    const query = new URLSearchParams();
    if (page !== null) {
        query.set("page", page);
    }

    const result = await requestProject(origin, `/api/projects/all/${lang}?${query}`, localizedProjectPage);
    if (result.data.some(project => project.language.code !== lang || !project.language.isEnabled)) {
        throw new ProjectRequestError(502);
    }
    return result;
}

export async function GetProject(
    origin: string,
    requestedLanguage: string | undefined,
    requestedSlug: string | undefined,
): Promise<LocalizedProjectModel> {
    const lang = validateLanguage(requestedLanguage);
    const slug = projectSlug.safeParse(requestedSlug);
    if (!slug.success) {
        throw new ProjectRequestError(404);
    }

    const project = await requestProject(origin, `/api/projects/${slug.data}/${lang}`, localizedProjectDetail);
    if (project.language.code !== lang || !project.language.isEnabled || project.slug !== slug.data ||
        !project.isVisible || !project.publishedAt) {
        throw new ProjectRequestError(502);
    }
    return project;
}

const legacyProject = z.object({
    id: z.string(),
    name: z.string(),
    subname: z.string(),
    description: z.array(z.string()),
    technologies: z.array(z.string()),
    cover: z.string(),
    date: z.string().optional(),
});

export async function GetLatestProjects({ lang }: ILangSupport): Promise<IProject[]> {
    try {
        return await requestProject(Config.HOST_URL, `/api/projects/latest/${validateLanguage(lang)}`, z.array(legacyProject));
    } catch {
        return [];
    }
}

export async function GetProjectImages({ id }: { id: string }): Promise<string[]> {
    try {
        return await requestProject(Config.HOST_URL, `/api/projects/${projectSlug.parse(id)}/images`, z.array(z.string()));
    } catch {
        return [];
    }
}
