import { z } from "zod";
import { articleDetail, articlePage, articleRouteLanguage } from "../../../../common/validations/articleSchemas";
import { contentLanguage, slug } from "../../../../common/validations/contentSchemas";

export class ArticleRequestError extends Error {
    constructor(public readonly status: number) {
        super("Article content is unavailable.");
    }
}

async function request<T>(url: URL, schema: z.ZodType<T>): Promise<T> {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (!response.ok) {
            throw new ArticleRequestError(response.status);
        }
        return schema.parse(await response.json());
    } catch (error) {
        throw error instanceof ArticleRequestError ? error : new ArticleRequestError(502);
    }
}

function routeLanguage(value: string | undefined) {
    const parsed = contentLanguage.safeParse(value);
    if (!parsed.success) {
        throw new ArticleRequestError(404);
    }
    return parsed.data;
}

export async function getArticles(url: URL, requestedLanguage: string | undefined) {
    const lang = routeLanguage(requestedLanguage);
    const endpoint = new URL(`/api/${lang}/articles`, url.origin);
    for (const key of ["page", "search"]) {
        const value = url.searchParams.get(key);
        if (value !== null) {
            endpoint.searchParams.set(key, value);
        }
    }
    const result = await request(endpoint, articlePage);
    if (result.data.some(item => !item.language.isEnabled || articleRouteLanguage(item.language.code) !== lang)) {
        throw new ArticleRequestError(502);
    }
    return result;
}

export async function getArticle(url: URL, requestedLanguage: string | undefined, requestedSlug: string | undefined) {
    const lang = routeLanguage(requestedLanguage);
    const parsed = slug.safeParse(requestedSlug);
    if (!parsed.success) {
        throw new ArticleRequestError(404);
    }
    const article = await request(new URL(`/api/${lang}/articles/${parsed.data}`, url.origin), articleDetail);
    if (!article.isVisible || !article.publishedAt || article.slug !== parsed.data ||
        !article.language.isEnabled || articleRouteLanguage(article.language.code) !== lang) {
        throw new ArticleRequestError(502);
    }
    return article;
}
