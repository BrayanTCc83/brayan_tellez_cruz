import { defineConfig } from 'astro/config';

import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

import baseUrl from './src/router/_base';

export default defineConfig({
    output: 'server',
    adapter: node({
        mode: 'standalone',
    }),
    site: import.meta.env.DEV ? 'http://localhost:3000' : 'https://www.brayantellez.com',
    integrations: [
        react({
            experimentalReactChildren: true,
            include: ['**/react/*']
        }),
        sitemap({
            changefreq: 'weekly',
            i18n: {
                defaultLocale: 'es',
                locales: {
                    es: 'es-ES', // The `defaultLocale` value must present in `locales` keys
                    en: 'en-US',
                    zh: 'zh-CH',
                },
            },
            customPages: [
                `${baseUrl}/`,
                `${baseUrl}/es`,
                `${baseUrl}/en`,
                `${baseUrl}/zh`,
                `${baseUrl}/es/learn`,
                `${baseUrl}/en/learn`,
                `${baseUrl}/zh/learn`,
                `${baseUrl}/es/projects`,
                `${baseUrl}/en/projects`,
                `${baseUrl}/zh/projects`
            ]
        })
    ],
    publicDir: "public",
    server: {
        fs: {
            allow: ['../'],
        },
    },
    redirects: {
        "/inicio": "/es"
    },
});