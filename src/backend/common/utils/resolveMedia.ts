import type { MediaModel } from "../../../common/models/MediaModel";

export function resolveMedia<T extends MediaModel | null>(media: T, origin: string): T;
export function resolveMedia(media: MediaModel | null, origin: string): MediaModel | null {
    if (!media) {
        return null;
    }
    return {
        ...media,
        url: new URL(media.url, origin).href,
        formats: media.formats && Object.fromEntries(Object.entries(media.formats).map(([name, format]) => [
            name, { ...format, url: new URL(format.url, origin).href },
        ])),
    };
}
