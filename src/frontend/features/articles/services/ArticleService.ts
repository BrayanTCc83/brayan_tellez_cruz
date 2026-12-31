import { articleDetail, articlePage, articleRouteLanguage } from "../../../../common/validations/articleSchemas";
import { getCatalog } from "../../../common/services/CatalogService";
import { PageRequestError } from "../../../common/services/PageRequestError";

export async function getArticles(url: URL, lang: string | undefined) {
    const result = await getCatalog(url, lang, "articles", articlePage);
    if (result.data.some(item => !item.language.isEnabled || articleRouteLanguage(item.language.code) !== lang)) {
        throw new PageRequestError(502);
    }
    return result;
}

export async function getArticle(url: URL, lang: string | undefined, slug: string | undefined) {
    const article = await getCatalog(url, lang, "articles", articleDetail, { slug });
    if (!article.isVisible || !article.publishedAt || article.slug !== slug ||
        !article.language.isEnabled || articleRouteLanguage(article.language.code) !== lang) {
        throw new PageRequestError(502);
    }
    return article;
}
