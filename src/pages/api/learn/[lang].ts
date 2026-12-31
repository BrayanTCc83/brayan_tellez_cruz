import type { APIRoute } from "astro";

export const GET: APIRoute = ({ params, redirect, url }) =>
    redirect(`/api/${encodeURIComponent(params.lang ?? "")}/learn${url.search}`, 308);
