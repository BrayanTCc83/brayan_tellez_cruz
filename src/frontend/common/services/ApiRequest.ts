import type { z } from "zod";
import { logRequestFailure } from "../../../common/utils/RequestDiagnostics";
import { PageRequestError } from "./PageRequestError";

const timeoutMs = 12000;

export async function requestApi<T>(endpoint: URL, schema: z.ZodType<T>): Promise<T> {
    const startedAt = performance.now();
    let stage: "network" | "http" | "json" | "validation" = "network";
    let status: number | undefined;

    try {
        const response = await fetch(endpoint, {
            redirect: "error",
            signal: AbortSignal.timeout(timeoutMs),
        });
        status = response.status;
        if (!response.ok) {
            stage = "http";
            throw new PageRequestError(response.status);
        }
        stage = "json";
        const payload: unknown = await response.json();
        stage = "validation";
        return schema.parse(payload);
    } catch (error) {
        logRequestFailure("Astro API", {
            method: "GET",
            path: endpoint.pathname,
            stage,
            status,
            timeoutMs,
            durationMs: Math.round(performance.now() - startedAt),
        }, stage === "http" ? undefined : error);
        throw error instanceof PageRequestError ? error : new PageRequestError(502);
    }
}
