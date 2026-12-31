import { z } from "zod";

type RequestStage = "setup" | "network" | "http" | "json" | "validation" | "handler";

interface RequestFailure {
    method: string;
    path: string;
    stage: RequestStage;
    durationMs?: number;
    timeoutMs?: number;
    status?: number;
    querySections?: string[];
}

function describeError(error: unknown) {
    if (!(error instanceof Error)) {
        return { name: "UnknownError" };
    }

    const name = /^[A-Za-z][A-Za-z0-9]{0,39}$/.test(error.name) ? error.name : "Error";
    const code = "code" in error && typeof error.code === "string"
        && /^(?:E[A-Z0-9_]+|UND_ERR_[A-Z0-9_]+|CERT_[A-Z0-9_]+|UNABLE_TO_VERIFY_LEAF_SIGNATURE|DEPTH_ZERO_SELF_SIGNED_CERT)$/.test(error.code)
        && error.code.length <= 48 ? error.code : undefined;
    return { name, ...(code && { code }) };
}

function describeFailure(error: unknown) {
    if (error instanceof z.ZodError) {
        return {
            ...describeError(error),
            issueCount: error.issues.length,
            issues: error.issues.slice(0, 10).map(issue => ({
                code: issue.code,
                path: issue.path.slice(0, 12).map(segment =>
                    typeof segment === "number" || (typeof segment === "string" && /^[\w.-]{1,64}$/.test(segment))
                        ? segment
                        : "[field]",
                ),
            })),
        };
    }

    const causes = [];
    let cause: unknown = error;
    while (cause instanceof Error && causes.length < 3 && cause.cause !== undefined) {
        cause = cause.cause;
        causes.push(describeError(cause));
    }
    return { ...describeError(error), ...(causes.length && { causes }) };
}

export function logRequestFailure(service: "Strapi" | "Astro API", failure: RequestFailure, error?: unknown) {
    const details = error === undefined ? failure : { ...failure, error: describeFailure(error) };
    const message = `[${service}] Request failed`;

    // Keep nested validation issues visible in server logs without serializing the error itself.
    if (failure.status !== undefined && failure.status >= 400 && failure.status < 500) {
        console.warn(message, JSON.stringify(details));
    } else {
        console.error(message, JSON.stringify(details));
    }
}
