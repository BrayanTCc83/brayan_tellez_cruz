import type { APIRoute } from "astro";
import { logRequestFailure } from "../../../common/utils/RequestDiagnostics";

export function withApiErrors(
    action: APIRoute,
    message = "Content temporarily unavailable.",
): APIRoute {
    return async context => {
        const startedAt = performance.now();
        try {
            return await action(context);
        } catch (error) {
            logRequestFailure("Astro API", {
                method: context.request.method,
                path: context.url.pathname,
                stage: "handler",
                status: 502,
                durationMs: Math.round(performance.now() - startedAt),
            }, error);
            return Response.json({ error: message }, { status: 502 });
        }
    };
}

export const apiNotFound: APIRoute = () => Response.json(
    { error: "Endpoint not found." },
    { status: 404, headers: { "Cache-Control": "no-store" } },
);
