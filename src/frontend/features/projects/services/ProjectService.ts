import { routeLanguageCode } from "../../../../common/validations/contentSchemas";
import { PageRequestError } from "../../../common/services/PageRequestError";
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

export { PageRequestError as ProjectRequestError };

async function requestProject<T>(origin: string, path: string, schema: z.ZodType<T>): Promise<T> {
    try {
        const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(12000) });
        if (!response.ok) {
            throw new PageRequestError(response.status);
        }
        return schema.parse(await response.json());
    } catch (error) {
        throw error instanceof PageRequestError ? error : new PageRequestError(502);
    }
}

function validateLanguage(lang: string | undefined) {
    const result = projectLanguage.safeParse(lang);
    if (!result.success) {
        throw new PageRequestError(404);
    }
    return result.data;
}

export async function GetAllProjects(url: URL, requestedLanguage: string | undefined) {
    const lang = validateLanguage(requestedLanguage);
    const query = new URLSearchParams();
    for (const key of ["page", "pageSize", "search"]) {
        const value = url.searchParams.get(key);
        if (value !== null) {
            query.set(key, value);
        }
    }

    const result = await requestProject(url.origin, `/api/projects/all/${lang}?${query}`, localizedProjectPage);
    if (result.data.some(project => routeLanguageCode(project.language.code) !== lang || !project.language.isEnabled)) {
        throw new PageRequestError(502);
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
        throw new PageRequestError(404);
    }

    const project = await requestProject(origin, `/api/projects/${slug.data}/${lang}`, localizedProjectDetail);
    if (routeLanguageCode(project.language.code) !== lang || !project.language.isEnabled || project.slug !== slug.data ||
        !project.isVisible || !project.publishedAt) {
        throw new PageRequestError(502);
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

export async function GetProjectImages({ id, lang }: { id: string; lang?: string }): Promise<string[]> {
    try {
        const query = lang ? `?lang=${validateLanguage(lang)}` : "";
        return await requestProject(Config.HOST_URL, `/api/projects/${projectSlug.parse(id)}/images${query}`, z.array(z.string()));
    } catch {
        return [];
    }
}
