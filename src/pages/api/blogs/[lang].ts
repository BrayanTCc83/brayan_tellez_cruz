import type { APIRoute } from "astro";

export const GET: APIRoute = ({ params, redirect, url }) =>
    redirect(`/api/${params.lang}/articles${url.search}`, 301);
