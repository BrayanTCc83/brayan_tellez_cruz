import { getPageErrorStatus } from "../services/PageRequestError";

export interface PageData<T> {
    data?: T;
    errorStatus?: number;
}

export async function preparePage<T>(
    response: { status?: number; headers: Headers },
    load: () => Promise<T>,
): Promise<PageData<T>> {
    try {
        return { data: await load() };
    } catch (error) {
        const errorStatus = getPageErrorStatus(error);
        response.status = errorStatus;
        response.headers.set("Cache-Control", "no-store");
        return { errorStatus };
    }
}
