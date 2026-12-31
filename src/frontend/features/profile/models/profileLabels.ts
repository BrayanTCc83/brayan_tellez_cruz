import es from "../../../common/locales/es/translation.json";
import en from "../../../common/locales/en/translation.json";
import zh from "../../../common/locales/zh/translation.json";
import { getCatalogLabels } from "../../../common/models/catalogLabels";
import { getProjectLabels } from "../../projects/models/projectLabels";

const labels = {
    es: { ...es.about, experience: "Experiencia", moreVideos: "Ver más", videosUnavailable: "Los vídeos no están disponibles en este momento.", projectsUnavailable: "Los proyectos recientes no se pudieron cargar.", social: "Redes sociales" },
    en: { ...en.about, experience: "Experience", moreVideos: "More videos", videosUnavailable: "Videos are temporarily unavailable.", projectsUnavailable: "Recent projects could not be loaded.", social: "Social links" },
    zh: { ...zh.about, experience: "工作经历", moreVideos: "更多视频", videosUnavailable: "视频暂时无法加载。", projectsUnavailable: "无法加载最近的项目。", social: "社交链接" },
};

export function getProfileLabels(lang: string) {
    const profile = lang === "en" ? labels.en : lang === "zh" ? labels.zh : labels.es;
    const catalog = getCatalogLabels(lang);
    const projects = getProjectLabels(lang);
    return {
        ...profile, books: catalog.books, previous: catalog.previous, next: catalog.next,
        repository: projects.repository, projectDetails: projects.projects.details,
    };
}
