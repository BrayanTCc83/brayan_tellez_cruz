import es from "../../../common/locales/es/translation.json";
import en from "../../../common/locales/en/translation.json";
import zh from "../../../common/locales/zh/translation.json";

const labels = {
    es: { ...es.learn, nodeDescription: "Descripci?n", free: "Gratuito", beginner: "Principiante", intermediate: "Intermedio", advanced: "Avanzado", empty: "No hay cursos disponibles en este idioma.", failed: "No se pudo cargar el contenido del curso.", missing: "El contenido no está disponible en este idioma.", invalid: "La página solicitada no es válida.", details: "Ver curso", syllabus: "Temario", overview: "Introducción", objectives: "Objetivos", requirements: "Requisitos", flow: "Ruta del curso", noLessons: "Todavía no hay lecciones disponibles.", previous: "Anterior", next: "Siguiente", minutes: "min" },
    en: { ...en.learn, nodeDescription: "Description", free: "Free", beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", empty: "No courses are available in this language.", failed: "Course content could not be loaded.", missing: "This content is unavailable in this language.", invalid: "The requested page is invalid.", details: "View course", syllabus: "Syllabus", overview: "Introduction", objectives: "Objectives", requirements: "Requirements", flow: "Course path", noLessons: "There are no lessons available yet.", previous: "Previous", next: "Next", minutes: "min" },
    zh: { ...zh.learn, nodeDescription: "??", free: "免费", beginner: "入门", intermediate: "中级", advanced: "高级", empty: "暂无此语言的课程。", failed: "无法加载课程内容。", missing: "此内容暂无该语言版本。", invalid: "请求的页面无效。", details: "查看课程", syllabus: "课程目录", overview: "简介", objectives: "学习目标", requirements: "先修要求", flow: "学习路线", noLessons: "暂无可用课时。", previous: "上一课", next: "下一课", minutes: "分钟" },
};

export function getCourseLabels(lang: string) {
    return lang === "en" ? labels.en : lang === "zh" ? labels.zh : labels.es;
}
