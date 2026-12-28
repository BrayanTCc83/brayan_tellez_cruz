import type { APIRoute } from "astro";

export const GET: APIRoute = ({ params, redirect, url }) =>
    redirect(`/api/${params.lang}/articles/${encodeURIComponent(params.id ?? "")}${url.search}`, 301);
