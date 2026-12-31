import type { APIRoute } from "astro";
import { contentLanguage } from "../../../common/validations/contentSchemas";

export const getRoutes: APIRoute = ({ params }) => {
    const lang = contentLanguage.safeParse(params.lang);
    if (!lang.success) {
        return Response.json({ error: "Invalid route language." }, { status: 400 });
    }

    const api = `/api/${lang.data}`;
    return Response.json({
        endpoints: {
            project: [
                `${api}/projects`,
                `${api}/projects/latest`,
                `${api}/projects/:slug`,
                `${api}/projects/:slug/images`,
            ],
            blog: [`${api}/articles`, `${api}/articles/:slug`],
            data: [`${api}/profile`, `${api}/projects/featured`, `${api}/projects/featured/images`, `${api}/youtube/latest`],
            learn: [`${api}/learn`, `${api}/learn/:slug`, `${api}/learn/:slug/:lesson`],
            books: [`${api}/books`, `${api}/books/:slug`],
            reviews: [`${api}/reviews`, `${api}/reviews/:slug`],
        },
    });
};
