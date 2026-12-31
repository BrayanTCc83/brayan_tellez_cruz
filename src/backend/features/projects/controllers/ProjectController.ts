import type { APIRoute } from "astro";
import { z } from "zod";
import { contentLanguage, page, searchText, slug } from "../../../../common/validations/contentSchemas";
import { findProject, listProjects, toLegacyProject } from "../services/ProjectService";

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
    lang: contentLanguage,
    page,
    pageSize: page.max(100),
    search: searchText.optional(),
});
const projectParams = z.object({ lang: contentLanguage, slug });

export const getProjects = projectController(async ({ params, url }) => {
    const input = listParams.safeParse({
        lang: params.lang,
        page: url.searchParams.get("page") ?? 1,
        pageSize: url.searchParams.get("pageSize") ?? 24,
        search: url.searchParams.get("search") ?? undefined,
    });
    if (!input.success) {
        return invalidRequest();
    }

    const { lang, page, pageSize, search } = input.data;
    return Response.json(await listProjects(lang, page, pageSize, search));
});

export const getLatestProjects = projectController(async ({ params }) => {
    const lang = contentLanguage.safeParse(params.lang);
    if (!lang.success) {
        return invalidRequest();
    }

    const { data } = await listProjects(lang.data, 1, 3);
    return Response.json(data.map(toLegacyProject));
});

export const getProject = projectController(async ({ params }) => {
    const input = projectParams.safeParse(params);
    if (!input.success) {
        return invalidRequest();
    }

    const project = await findProject(input.data.lang, input.data.slug);
    return project ? Response.json(project) : notFound();
});

export const getFeaturedProject = projectController(async ({ params }) => {
    const lang = contentLanguage.safeParse(params.lang);
    if (!lang.success) {
        return invalidRequest();
    }

    const project = await findProject(lang.data);
    return project ? Response.json(toLegacyProject(project)) : notFound();
});

export const getProjectImages = projectController(async ({ params }) => {
    const input = projectParams.safeParse(params);
    if (!input.success) {
        return invalidRequest();
    }

    const project = await findProject(input.data.lang, input.data.slug);
    return project ? Response.json(project.images.map(image => image.url)) : notFound();
});

export const getFeaturedProjectImages = projectController(async ({ params }) => {
    const lang = contentLanguage.safeParse(params.lang);
    if (!lang.success) {
        return invalidRequest();
    }

    const project = await findProject(lang.data);
    return project ? Response.json(project.images.map(image => image.url)) : notFound();
});
