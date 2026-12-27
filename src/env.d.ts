/// <reference types="astro/client" />

import type { UserModel } from "./models/user";

declare global {
    namespace NodeJS {
        interface ProcessEnv {
            YOUTUBE_API_KEY: string;
            YOUTUBE_CHANNEL_ID: string;
            HOST_URL: string;
            PUBLIC_KEY: string;
            API_URL: string;
            STRAPI_READ_ONLY_TOKEN: string;
        }
    }
};

export {};