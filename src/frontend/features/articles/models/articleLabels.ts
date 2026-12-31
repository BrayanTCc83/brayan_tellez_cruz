import es from "../../../common/locales/es/translation.json";
import en from "../../../common/locales/en/translation.json";
import zh from "../../../common/locales/zh/translation.json";

const labels = {
    es: { ...es, empty: "No hay artículos disponibles.", missing: "El artículo no está disponible en este idioma.", failed: "No se pudieron cargar los artículos.", invalid: "La búsqueda o la página solicitada no es válida.", previous: "Anterior", next: "Siguiente" },
    en: { ...en, empty: "No articles are available.", missing: "This article is unavailable in this language.", failed: "Articles could not be loaded.", invalid: "The requested search or page is invalid.", previous: "Previous", next: "Next" },
    zh: { ...zh, empty: "暂无文章。", missing: "此文章暂无该语言版本。", failed: "无法加载文章。", invalid: "搜索或页码无效。", previous: "上一页", next: "下一页" },
};

export function getArticleLabels(lang: string | undefined) {
    return lang === "en" ? labels.en : lang === "zh" ? labels.zh : labels.es;
}
