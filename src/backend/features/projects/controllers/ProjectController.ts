import type { APIRoute } from "astro";
import { z } from "zod";
import { searchText } from "../../../../common/validations/contentSchemas";
import { SPANISH } from "../../../../utils/langs";
import { findProject, listProjects, toLegacyProject } from "../services/ProjectService";
import { projectLanguage, projectPage, projectPageSize, projectSlug } from "../validations/projectSchemas";

function projectController(action: APIRoute): APIRoute {
    return async context => {
        try {
            return await action(context);
        } catch (error) {
            console.error("Project endpoint failed", error instanceof Error ? error.name : "Unknown error");
            return Response.json({ error: "Project content is temporarily unavailable." }, { status: 502 });
        }
    };
}

function invalidRequest() {
    return Response.json({ error: "Invalid project request." }, { status: 400 });
}

function notFound() {
    return Response.json({ error: "Project is unavailable in this language." }, { status: 404 });
}

const listParams = z.object({
    lang: projectLanguage,
    page: projectPage,
    pageSize: projectPage.max(100),
    search: searchText.optional(),
});

export const getProjects = projectController(async ({ params, url }) => {
    const input = listParams.safeParse({
        lang: params.lang,
        page: url.searchParams.get("page") ?? 1,
        pageSize: url.searchParams.get("pageSize") ?? projectPageSize,
        search: url.searchParams.get("search") ?? undefined,
    });
    if (!input.success) {
        return invalidRequest();
    }

    const { lang, page, pageSize, search } = input.data;
    return Response.json(await listProjects(lang, page, pageSize, search));
});

export const getLatestProjects = projectController(async ({ params }) => {
    const lang = projectLanguage.safeParse(params.lang);
    if (!lang.success) {
        return invalidRequest();
    }

    const { data } = await listProjects(lang.data, 1, 3);
    return Response.json(data.map(toLegacyProject));
});

export const getProject = projectController(async ({ params }) => {
    const input = z.object({ lang: projectLanguage, id: projectSlug }).safeParse(params);
    if (!input.success) {
        return invalidRequest();
    }

    const project = await findProject(input.data.lang, input.data.id);
    return project ? Response.json(project) : notFound();
});

export const getFeaturedProject = projectController(async ({ params }) => {
    const lang = projectLanguage.safeParse(params.lang);
    if (!lang.success) {
        return invalidRequest();
    }

    const project = await findProject(lang.data);
    return project ? Response.json(toLegacyProject(project)) : notFound();
});

export const getProjectImages = projectController(async ({ params, url }) => {
    const input = z.object({ lang: projectLanguage, id: projectSlug.optional() }).safeParse({
        lang: url.searchParams.get("lang") ?? SPANISH,
        id: params.id,
    });
    if (!input.success) {
        return invalidRequest();
    }

    const project = await findProject(input.data.lang, input.data.id);
    return project ? Response.json(project.images.map(image => image.url)) : notFound();
});
