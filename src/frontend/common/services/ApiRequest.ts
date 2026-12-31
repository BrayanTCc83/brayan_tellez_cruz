import type { z } from "zod";
import { PageRequestError } from "./PageRequestError";

export async function requestApi<T>(endpoint: URL, schema: z.ZodType<T>): Promise<T> {
    try {
        const response = await fetch(endpoint, {
            redirect: "error",
            signal: AbortSignal.timeout(12000),
        });
        if (!response.ok) {
            throw new PageRequestError(response.status);
        }
        return schema.parse(await response.json());
    } catch (error) {
        throw error instanceof PageRequestError ? error : new PageRequestError(502);
    }
}
