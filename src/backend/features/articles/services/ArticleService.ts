import type { ContentLanguage } from "../../../../common/validations/contentSchemas";
import type { ArticleSummaryModel, LocalizedArticleModel } from "../../../../common/models/ArticleModel";
import type { MediaModel } from "../../../../common/models/MediaModel";
import { articleRouteLanguage } from "../../../../common/validations/articleSchemas";
import { getStrapiApiUrl } from "../../../utils/StrapiFetch";
import { queryArticle, queryArticlePage } from "../queries/ArticleQueries";

type Article = NonNullable<Awaited<ReturnType<typeof queryArticlePage>>["data"][number]>;

function localizeMedia(media: MediaModel, origin: string): MediaModel {
    return {
        ...media,
        url: new URL(media.url, origin).href,
        formats: media.formats && Object.fromEntries(Object.entries(media.formats).map(([name, format]) => [
            name, { ...format, url: new URL(format.url, origin).href },
        ])),
    };
}

function localizeSummary<T extends Article["translations"][number]>(
    article: Omit<Article, "translations"> & { translations: T[] },
    lang: string,
    origin: string,
) {
    const [translation, duplicate] = article.translations;
    if (!article.isVisible || !article.publishedAt || !translation?.publishedAt || duplicate ||
        !translation.language.isEnabled || articleRouteLanguage(translation.language.code) !== lang) {
        throw new Error("Unexpected article publication or translation");
    }

    const summary: ArticleSummaryModel = {
        documentId: article.documentId,
        slug: article.slug,
        cover: article.cover && localizeMedia(article.cover, origin),
        title: translation.title,
        description: translation.description,
        language: translation.language,
        readingTime: translation.readingTime,
        translationDocumentId: translation.documentId,
        translationPublishedAt: translation.publishedAt,
    };
    return { summary, translation };
}

export async function listArticles(lang: ContentLanguage, page: number, pageSize: number, search?: string) {
    const { data, meta } = await queryArticlePage(lang, page, pageSize, search);
    const origin = getStrapiApiUrl().origin;
    return { data: data.map(article => localizeSummary(article, lang, origin).summary), meta };
}

export async function findArticle(lang: ContentLanguage, slug: string): Promise<LocalizedArticleModel | null> {
    const article = await queryArticle(lang, slug);
    if (!article) {
        return null;
    }
    if (article.slug !== slug) {
        throw new Error("Unexpected article slug");
    }

    const origin = getStrapiApiUrl().origin;
    const { summary, translation } = localizeSummary(article, lang, origin);
    const seo = translation.seo;
    return {
        ...summary,
        id: article.id,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
        publishedAt: article.publishedAt,
        isVisible: article.isVisible,
        isFeatured: article.isFeatured,
        content: translation.content.map(block => block.__component === "content.image"
            ? { ...block, image: localizeMedia(block.image, origin) }
            : block),
        seo: seo && { ...seo, image: seo.image && localizeMedia(seo.image, origin) },
    };
}
