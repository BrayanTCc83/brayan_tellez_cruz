import type { z } from "zod";
import { logRequestFailure } from "../../../common/utils/RequestDiagnostics";
import Config from "../../../config/HostConfig";
import { PageRequestError } from "./PageRequestError";

const timeoutMs = 12000;

export async function requestApi<T>(
    path: `/api/${string}`,
    schema: z.ZodType<T>,
    searchParams?: URLSearchParams,
): Promise<T> {
    const startedAt = performance.now();
    let stage: "setup" | "network" | "http" | "json" | "validation" = "setup";
    let status: number | undefined;

    try {
        const host = new URL(Config.HOST_URL);
        if (!["http:", "https:"].includes(host.protocol) || host.username || host.password) {
            throw new TypeError("HOST_URL must be an HTTP(S) URL without credentials.");
        }
        const endpoint = new URL(path, host.origin);
        endpoint.search = searchParams?.toString() ?? "";

        stage = "network";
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
            path,
            stage,
            status,
            timeoutMs,
            durationMs: Math.round(performance.now() - startedAt),
        }, stage === "http" ? undefined : error);
        throw error instanceof PageRequestError ? error : new PageRequestError(502);
    }
}
