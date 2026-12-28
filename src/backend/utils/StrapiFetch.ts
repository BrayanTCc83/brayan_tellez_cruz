import Config from "../../common/config/Config";

export const STRAPI_READ_ONLY_TOKEN = Config.STRAPI_READ_ONLY_TOKEN;
export const PUBLIC_STRAPI_HOST_URL = Config.API_URL;

export interface StrapiFetch {
    endpoint: string;
    method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
    body?: BodyInit | Record<string, unknown>;
    acceptHeader?: string;
    token?: string;
}

export interface StrapiQuery {
    fields?: string[];
    populate?: Record<string, StrapiQuery | boolean>;
    on?: Record<string, StrapiQuery | boolean>;
    status?: "published" | "draft";
    filters?: Record<string, unknown>;
    sort?: string[];
    pagination?: {
        page?: number;
        pageSize?: number;
        start?: number;
        limit?: number;
    };
}

export function getStrapiApiUrl(): URL {
    const url = new URL(process.env.API_URL ?? PUBLIC_STRAPI_HOST_URL);
    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Invalid Strapi URL protocol");
    }
    url.pathname = url.pathname.replace(/\/+$/, "").replace(/\/api$/, "") + "/api/";
    url.search = "";
    url.hash = "";
    return url;
}

export const strapiFetch = async ({
    endpoint,
    method = "GET",
    body,
    acceptHeader = "application/json",
    token = process.env.STRAPI_READ_ONLY_TOKEN ?? STRAPI_READ_ONLY_TOKEN,
}: StrapiFetch) => {
    const headers = new Headers();

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    if (acceptHeader) {
        headers.set("Accept", acceptHeader);
    }

    let requestBody: BodyInit | undefined;

    if (body instanceof FormData) {
        requestBody = body;
    } else if (body !== undefined) {
        headers.set("Content-Type", "application/json");
        requestBody = JSON.stringify(body);
    }

    try {
        const url = new URL(getStrapiApiUrl());
        const separator = endpoint.indexOf("?");
        const path = separator === -1 ? endpoint : endpoint.slice(0, separator);
        url.pathname += path.replace(/^\/+/, "");
        url.search = separator === -1 ? "" : endpoint.slice(separator);
        return await fetch(url, {
            method,
            headers,
            body: requestBody,
            redirect: "error",
            signal: AbortSignal.timeout(10000),
        });
    } catch {
        throw new Error("Error on Strapi Fetch");
    }
};

const mapStrapiQuery = (
    params: URLSearchParams,
    prefix: string,
    value: unknown,
) => {
    if (Array.isArray(value)) {
        value.forEach((v, i) => {
            mapStrapiQuery(params, `${prefix}[${i}]`, v);
        });
        return;
    }

    if (typeof value === "object" && value !== null) {
        Object.entries(value).forEach(([key, val]) => {
            mapStrapiQuery(params, `${prefix}[${key}]`, val);
        });
        return;
    }

    params.append(prefix, String(value));

};

export const buildGetEndpoint = (endpoint: string, query?: StrapiQuery) => {
    const params = new URLSearchParams();

    if (query) {
        Object.entries(query).forEach(([key, value]) => {
            mapStrapiQuery(params, key, value);
        });
    }

    return params.size ? `${endpoint}?${params.toString()}` : endpoint;
};