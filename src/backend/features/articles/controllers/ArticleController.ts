import type { APIRoute } from "astro";
import { z } from "zod";
import { contentLanguage, page, slug } from "../../../../common/validations/contentSchemas";
import { findArticle, listArticles } from "../services/ArticleService";

const listInput = z.object({
    lang: contentLanguage,
    page,
    pageSize: page.max(100),
    search: z.string().min(1).max(50).regex(/^[\p{L}\p{N} ]+$/u).optional(),
});
const detailInput = z.object({ lang: contentLanguage, slug });

function articleController(handler: APIRoute): APIRoute {
    return async context => {
        try {
            return await handler(context);
        } catch (error) {
            console.error("Article endpoint failed", error instanceof Error ? error.name : "Unknown error");
            return Response.json({ error: "Article content is temporarily unavailable." }, { status: 502 });
        }
    };
}

export const getArticles = articleController(async ({ params, url }) => {
    const parsed = listInput.safeParse({
        lang: params.lang,
        page: url.searchParams.get("page") ?? 1,
        pageSize: url.searchParams.get("pageSize") ?? 24,
        search: url.searchParams.get("search") ?? undefined,
    });
    if (!parsed.success) {
        return Response.json({ error: "Invalid article list request." }, { status: 400 });
    }
    const { lang, page, pageSize, search } = parsed.data;
    return Response.json(await listArticles(lang, page, pageSize, search));
});

export const getArticle = articleController(async ({ params }) => {
    const parsed = detailInput.safeParse(params);
    if (!parsed.success) {
        return Response.json({ error: "Invalid article request." }, { status: 400 });
    }
    const article = await findArticle(parsed.data.lang, parsed.data.slug);
    return article
        ? Response.json(article)
        : Response.json({ error: "Article is unavailable in this language." }, { status: 404 });
});
