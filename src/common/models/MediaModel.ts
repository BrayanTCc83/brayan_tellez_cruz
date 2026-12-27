export interface MediaFormatModel {
    url: string;
    width: number;
    height: number;
    size: number;
    mime: string;
    ext: string;
}

export interface MediaModel {
    id: number;
    documentId?: string;
    name: string;
    alternativeText: string | null;
    caption: string | null;
    width: number | null;
    height: number | null;
    url: string;
    mime: string;
    ext: string;
    size: number;
    formats?: Record<string, MediaFormatModel> | null;
}