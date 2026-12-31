import { articleDetail, articlePage, articleRouteLanguage } from "../../../../common/validations/articleSchemas";
import { getCatalog } from "../../../common/services/CatalogService";
import { PageRequestError } from "../../../common/services/PageRequestError";

export async function getArticles(searchParams: URLSearchParams, lang: string | undefined) {
    const result = await getCatalog(lang, "articles", articlePage, { searchParams });
    if (result.data.some(item => !item.language.isEnabled || articleRouteLanguage(item.language.code) !== lang)) {
        throw new PageRequestError(502);
    }
    return result;
}

export async function getArticle(lang: string | undefined, slug: string | undefined) {
    const article = await getCatalog(lang, "articles", articleDetail, { detail: { slug } });
    if (!article.isVisible || !article.publishedAt || article.slug !== slug ||
        !article.language.isEnabled || articleRouteLanguage(article.language.code) !== lang) {
        throw new PageRequestError(502);
    }
    return article;
}
