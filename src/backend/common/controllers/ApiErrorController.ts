import type { APIRoute } from "astro";

export const apiNotFound: APIRoute = () => Response.json(
    { error: "Endpoint not found." },
    { status: 404, headers: { "Cache-Control": "no-store" } },
);
