import { z } from "zod";
import type { LocalizedProfileViewModel } from "../../../../common/models/ProfileModel";
import { httpUrl, routeLanguageCode, type ContentLanguage } from "../../../../common/validations/contentSchemas";
import { localizedProfileView } from "../../../../common/validations/profileSchemas";
import { PageRequestError } from "../../../common/services/PageRequestError";

async function read<T>(url: URL, schema: z.ZodType<T>): Promise<T> {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (!response.ok) {
            throw new PageRequestError(response.status);
        }
        return schema.parse(await response.json());
    } catch (error) {
        throw error instanceof PageRequestError ? error : new PageRequestError(502);
    }
}

export async function getProfile(url: URL, lang: ContentLanguage): Promise<LocalizedProfileViewModel> {
    const profile = await read(new URL(`/api/${lang}/profile`, url.origin), localizedProfileView);
    if (!profile.publishedAt || !profile.language.isEnabled || routeLanguageCode(profile.language.code) !== lang) {
        throw new PageRequestError(502);
    }
    return profile;
}

const videos = z.object({
    items: z.array(z.object({
        id: z.object({ videoId: z.string().regex(/^[A-Za-z0-9_-]+$/).optional() }),
        snippet: z.object({
            title: z.string(),
            thumbnails: z.object({
                high: z.object({ url: httpUrl, width: z.number(), height: z.number() }).optional(),
            }),
        }),
    })),
});

export async function getProfileVideos(url: URL) {
    const { items } = await read(new URL("/api/youtube/latest", url.origin), videos);
    return items.flatMap(({ id, snippet }) => id.videoId && snippet.thumbnails.high ? [{
        id: id.videoId,
        title: snippet.title,
        thumbnail: snippet.thumbnails.high,
    }] : []);
}

export type ProfileVideo = Awaited<ReturnType<typeof getProfileVideos>>[number];
