import type { ContentLanguage } from "../../../common/validations/contentSchemas";

const localeCodes = {
    es: ["es", "es-MX"],
    en: ["en", "en-US"],
    zh: ["zh", "zh-CH", "zh-CN"],
};

export function translationFilter(lang: ContentLanguage, search?: string) {
    return {
        publishedAt: { $notNull: true },
        language: {
            code: { $in: localeCodes[lang] },
            isEnabled: { $eq: true },
        },
        ...(search && { title: { $containsi: search } }),
    };
}
