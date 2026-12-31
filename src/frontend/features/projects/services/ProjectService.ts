import type { LocalizedProjectModel } from "../../../../common/models/ProjectModel";
import { routeLanguageCode } from "../../../../common/validations/contentSchemas";
import { localizedProjectDetail, localizedProjectPage } from "../../../../common/validations/projectSchemas";
import { getCatalog } from "../../../common/services/CatalogService";
import { PageRequestError } from "../../../common/services/PageRequestError";

export async function GetAllProjects(searchParams: URLSearchParams, lang: string | undefined) {
    const result = await getCatalog(lang, "projects", localizedProjectPage, { searchParams });
    if (result.data.some(project => routeLanguageCode(project.language.code) !== lang || !project.language.isEnabled)) {
        throw new PageRequestError(502);
    }
    return result;
}

export async function GetProject(
    lang: string | undefined,
    slug: string | undefined,
): Promise<LocalizedProjectModel> {
    const project = await getCatalog(lang, "projects", localizedProjectDetail, { detail: { slug } });
    if (routeLanguageCode(project.language.code) !== lang || !project.language.isEnabled || project.slug !== slug ||
        !project.isVisible || !project.publishedAt) {
        throw new PageRequestError(502);
    }
    return project;
}
