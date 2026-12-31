import { contentLanguage } from "../../common/validations/contentSchemas";
import { SPANISH } from "../../common/models/LanguageModel";

const translations = {
    es: {
        invalid: ["Solicitud inválida", "Revisa la búsqueda o vuelve al listado para empezar de nuevo."],
        forbidden: ["Acceso restringido", "Esta página requiere permisos adicionales."],
        missing: ["Contenido no encontrado", "Es posible que el contenido haya cambiado de dirección o que aún no esté disponible en este idioma."],
        missingPage: ["Página del listado no encontrada", "La página solicitada está fuera del rango de resultados disponibles."],
        limited: ["Demasiadas solicitudes", "Espera un momento antes de volver a intentarlo."],
        failed: ["El contenido no pudo cargarse", "Ocurrió un problema temporal. Puedes volver a intentarlo."],
        home: "Ir al inicio",
        back: "Volver al listado",
        first: "Ir a la primera página",
        retry: "Reintentar",
    },
    en: {
        invalid: ["Invalid request", "Check your search or return to the list to start again."],
        forbidden: ["Access restricted", "This page requires additional permissions."],
        missing: ["Content not found", "The content may have moved or may be unavailable in this language."],
        missingPage: ["Results page not found", "The requested page is outside the available range of results."],
        limited: ["Too many requests", "Wait a moment before trying again."],
        failed: ["Content could not be loaded", "A temporary problem occurred. You can try again."],
        home: "Go to home",
        back: "Return to the list",
        first: "Go to the first page",
        retry: "Try again",
    },
    zh: {
        invalid: ["请求无效", "请检查搜索条件，或返回列表重新开始。"],
        forbidden: ["访问受限", "访问此页面需要额外权限。"],
        missing: ["找不到内容", "内容可能已移动，或暂未提供此语言版本。"],
        missingPage: ["找不到结果页面", "请求的页码超出可用结果范围。"],
        limited: ["请求过于频繁", "请稍候再试。"],
        failed: ["无法加载内容", "遇到临时问题，请重试。"],
        home: "返回首页",
        back: "返回列表",
        first: "前往第一页",
        retry: "重试",
    },
};

export function getErrorLanguage(value: string | undefined) {
    return contentLanguage.safeParse(value).data ?? SPANISH;
}

export function getErrorMessages(lang: keyof typeof translations, status: number, missingPage: boolean) {
    const labels = translations[lang];
    const [title, description] = status === 400 ? labels.invalid
        : status === 401 || status === 403 ? labels.forbidden
        : status === 404 ? (missingPage ? labels.missingPage : labels.missing)
        : status === 429 ? labels.limited
        : labels.failed;

    return { ...labels, title, description };
}
