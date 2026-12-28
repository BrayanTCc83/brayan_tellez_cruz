import es from "../../../../data/es/translation.json";
import en from "../../../../data/en/translation.json";
import zh from "../../../../data/zh/translation.json";

const labels = {
    es: { ...es, empty: "No hay proyectos disponibles.", unavailable: "El proyecto no está disponible en este idioma.", failed: "No se pudieron cargar los proyectos.", invalid: "La página solicitada no es válida.", previous: "Anterior", next: "Siguiente", website: "Ver proyecto", repository: "Repositorio", gallery: "Galería del proyecto" },
    en: { ...en, empty: "No projects are available.", unavailable: "This project is unavailable in this language.", failed: "Projects could not be loaded.", invalid: "The requested page is invalid.", previous: "Previous", next: "Next", website: "View project", repository: "Repository", gallery: "Project gallery" },
    zh: { ...zh, empty: "暂无项目。", unavailable: "此项目暂无该语言版本。", failed: "无法加载项目。", invalid: "请求的页面无效。", previous: "上一页", next: "下一页", website: "查看项目", repository: "代码仓库", gallery: "项目图库" },
};

export function getProjectLabels(lang: string | undefined) {
    return lang === "en" ? labels.en : lang === "zh" ? labels.zh : labels.es;
}
