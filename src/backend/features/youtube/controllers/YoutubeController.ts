import type { APIRoute } from "astro";
import { contentLanguage } from "../../../../common/validations/contentSchemas";
import Config from "../../../common/config/Config";
import type { IYoutubeReponse } from "../models/YoutubeModel";
import { GetOrSaveYoutubeResponseCache } from "../services/YoutubeCache";

export const getLatestVideos: APIRoute = async ({ params }) => {
    if (!contentLanguage.safeParse(params.lang).success) {
        return Response.json({ error: "Invalid video language." }, { status: 400 });
    }

    const key = process.env.YOUTUBE_API_KEY ?? Config.YOUTUBE_API_KEY;
    const channelId = process.env.YOUTUBE_CHANNEL_ID ?? Config.YOUTUBE_CHANNEL_ID;
    if (!key || !channelId) {
        return Response.json({ error: "Videos temporarily unavailable." }, { status: 503 });
    }

    const url = new URL("https://www.googleapis.com/youtube/v3/search");
    url.search = new URLSearchParams({ key, channelId, part: "snippet,id", order: "date", maxResults: "3" }).toString();
    try {
        const data = await GetOrSaveYoutubeResponseCache<IYoutubeReponse>("latest", url.href);
        return Response.json(data);
    } catch {
        return Response.json({ error: "Videos temporarily unavailable." }, { status: 502 });
    }
};
