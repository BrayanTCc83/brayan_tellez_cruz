import { requestApi } from "./ApiRequest";
import { PageRequestError } from "./PageRequestError";
import type { z } from "zod";
import { contentLanguage, slug } from "../../../common/validations/contentSchemas";

export { PageRequestError as CatalogRequestError };

export async function getCatalog<T>(
    requestUrl: URL,
    lang: string | undefined,
    resource: "articles" | "books" | "learn" | "projects" | "reviews",
    schema: z.ZodType<T>,
    detail?: { slug: string | undefined; lesson?: string },
): Promise<T> {
    const language = contentLanguage.safeParse(lang);
    const identifier = detail && slug.safeParse(detail.slug);
    const lesson = detail?.lesson !== undefined ? slug.safeParse(detail.lesson) : undefined;
    if (!language.success || (identifier && !identifier.success) || (lesson && !lesson.success)) {
        throw new PageRequestError(404);
    }

    const endpoint = new URL(`/api/${language.data}/${resource}`, requestUrl.origin);
    if (identifier?.success) {
        endpoint.pathname += `/${identifier.data}`;
        if (lesson?.success) {
            endpoint.pathname += `/${lesson.data}`;
        }
    } else {
        for (const key of ["page", "pageSize", "search"]) {
            const value = requestUrl.searchParams.get(key);
            if (value !== null) {
                endpoint.searchParams.set(key, value);
            }
        }
    }

    return requestApi(endpoint, schema);
}
