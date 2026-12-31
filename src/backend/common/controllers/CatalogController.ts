import type { APIRoute } from "astro";
import type { PaginationModel } from "../../../common/models/StrapiModel";
import { z } from "zod";
import { contentLanguage, page, searchText, slug, type ContentLanguage } from "../../../common/validations/contentSchemas";

const positiveInteger = z.string().regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(value => page.safeParse(value).success);

const listParams = z.object({
    lang: contentLanguage,
    page: positiveInteger,
    pageSize: positiveInteger.refine(value => value <= 100),
    search: searchText.optional(),
});
const detailParams = z.object({ lang: contentLanguage, slug });

export function withErrors(action: APIRoute): APIRoute {
    return async context => {
        try {
            return await action(context);
        } catch (error) {
            console.error("Catalog request failed", error instanceof Error ? error.message.split("\n")[0] : "Unknown error");
            return Response.json({ error: "Content temporarily unavailable." }, { status: 502 });
        }
    };
}

export function catalogList(load: (lang: ContentLanguage, page: number, pageSize: number, search?: string) => Promise<{ meta: { pagination: PaginationModel } }>) {
    return withErrors(async ({ params, url }) => {
        const result = listParams.safeParse({
            lang: params.lang,
            page: url.searchParams.get("page") ?? "1",
            pageSize: url.searchParams.get("pageSize") ?? "24",
            search: url.searchParams.get("search") ?? undefined,
        });
        if (!result.success) {
            return Response.json({ error: "Invalid catalog request." }, { status: 400 });
        }

        const { lang, page, pageSize, search } = result.data;
        const collection = await load(lang, page, pageSize, search);
        if (page > Math.max(1, collection.meta.pagination.pageCount)) {
            return Response.json({ error: "Results page not found." }, { status: 404 });
        }
        return Response.json(collection);
    });
}

export function catalogDetail(load: (lang: ContentLanguage, slug: string) => Promise<unknown>) {
    return withErrors(async ({ params }) => {
        const result = detailParams.safeParse(params);
        if (!result.success) {
            return Response.json({ error: "Invalid catalog request." }, { status: 400 });
        }

        const record = await load(result.data.lang, result.data.slug);
        return record ? Response.json(record) : Response.json({ error: "Content not found." }, { status: 404 });
    });
}
