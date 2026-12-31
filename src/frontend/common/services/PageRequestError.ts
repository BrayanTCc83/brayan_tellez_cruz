export class PageRequestError extends Error {
    constructor(public readonly status: number) {
        super("Page content is unavailable.");
    }
}

export function getPageErrorStatus(error: unknown): number {
    if (error instanceof PageRequestError && Number.isInteger(error.status) && error.status >= 400 && error.status <= 599) {
        return error.status;
    }
    return 502;
}
