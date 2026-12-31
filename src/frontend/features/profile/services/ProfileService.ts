import { requestApi } from "../../../common/services/ApiRequest";
import { z } from "zod";
import type { LocalizedProfileViewModel } from "../../../../common/models/ProfileModel";
import { httpUrl, routeLanguageCode, type ContentLanguage } from "../../../../common/validations/contentSchemas";
import { localizedProfileView } from "../../../../common/validations/profileSchemas";
import { PageRequestError } from "../../../common/services/PageRequestError";

export async function getProfile(url: URL, lang: ContentLanguage): Promise<LocalizedProfileViewModel> {
    const profile = await requestApi(new URL(`/api/${lang}/profile`, url.origin), localizedProfileView);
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

export async function getProfileVideos(url: URL, lang: ContentLanguage) {
    const { items } = await requestApi(new URL(`/api/${lang}/youtube/latest`, url.origin), videos);
    return items.flatMap(({ id, snippet }) => id.videoId && snippet.thumbnails.high ? [{
        id: id.videoId,
        title: snippet.title,
        thumbnail: snippet.thumbnails.high,
    }] : []);
}

export type ProfileVideo = Awaited<ReturnType<typeof getProfileVideos>>[number];
