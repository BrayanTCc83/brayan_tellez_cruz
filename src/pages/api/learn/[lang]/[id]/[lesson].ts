import type { APIRoute } from "astro";

export const GET: APIRoute = ({ params, redirect, url }) =>
    redirect(`/api/${encodeURIComponent(params.lang ?? "")}/learn/${encodeURIComponent(params.id ?? "")}/${encodeURIComponent(params.lesson ?? "")}${url.search}`, 308);
