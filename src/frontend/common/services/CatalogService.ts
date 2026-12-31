import { requestApi } from "./ApiRequest";
import { PageRequestError } from "./PageRequestError";
import type { z } from "zod";
import { contentLanguage, slug } from "../../../common/validations/contentSchemas";

export { PageRequestError as CatalogRequestError };

export async function getCatalog<T>(
    lang: string | undefined,
    resource: "articles" | "books" | "learn" | "projects" | "reviews",
    schema: z.ZodType<T>,
    { detail, searchParams }: {
        detail?: { slug: string | undefined; lesson?: string };
        searchParams?: URLSearchParams;
    } = {},
): Promise<T> {
    const language = contentLanguage.safeParse(lang);
    const identifier = detail && slug.safeParse(detail.slug);
    const lesson = detail?.lesson !== undefined ? slug.safeParse(detail.lesson) : undefined;
    if (!language.success || (identifier && !identifier.success) || (lesson && !lesson.success)) {
        throw new PageRequestError(404);
    }

    const path: `/api/${string}` = `/api/${language.data}/${resource}`;
    if (identifier?.success) {
        const lessonPath = lesson?.success ? `/${lesson.data}` : "";
        return requestApi(`${path}/${identifier.data}${lessonPath}`, schema);
    }

    const query = new URLSearchParams();
    for (const key of ["page", "pageSize", "search"]) {
        const value = searchParams?.get(key);
        if (value !== undefined && value !== null) {
            query.set(key, value);
        }
    }

    return requestApi(path, schema, query);
}
