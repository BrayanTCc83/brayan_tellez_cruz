export interface StrapiModel {
    id: number;
    documentId: string;
    createdAt: string;
    updatedAt: string;
    publishedAt?: string | null;
}

export interface ComponentModel {
    id: number;
}

export interface PaginationParams {
    page: number;
    pageSize: number;
}

export interface PaginationModel extends PaginationParams {
    pageCount: number;
    total: number;
}

export interface StrapiErrorModel {
    status: number;
    name: string;
    message: string;
    details: unknown;
}

export interface StrapiResponse<T, M = Record<string, unknown>> {
    data: T;
    meta: M;
}

export type StrapiCollectionResponse<T> = StrapiResponse<
    T[],
    { pagination: PaginationModel }
>;

export type StrapiSingleResponse<T> = StrapiResponse<T | null>;

export interface StrapiErrorResponse {
    data: null;
    error: StrapiErrorModel;
}

export type JsonValue =
    | string
    | number
    | boolean
    | null
    | JsonValue[]
    | JsonObject;

export interface JsonObject {
    [key: string]: JsonValue;
}

export interface StrapiQueryOptions {
    fields?: string[];
    pagination?: PaginationParams;
    filters?: JsonObject;
    ordering?: string[];
    populate?: "*" | string[] | JsonObject;
}