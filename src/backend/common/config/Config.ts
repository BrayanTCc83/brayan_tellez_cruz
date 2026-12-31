import HostConfig from "../../../config/HostConfig";

const Config: NodeJS.ProcessEnv = {
    get HOST_URL(): string {
        return HostConfig.HOST_URL;
    },
    API_URL: import.meta.env.API_URL,
    YOUTUBE_API_KEY: import.meta.env.YOUTUBE_API_KEY,
    YOUTUBE_CHANNEL_ID: import.meta.env.YOUTUBE_CHANNEL_ID,
    PUBLIC_KEY: import.meta.env.PUBLIC_KEY,
    STRAPI_READ_ONLY_TOKEN: import.meta.env.STRAPI_READ_ONLY_TOKEN,
};

export default Config;
