import { contentLanguage } from "../../../../common/validations/contentSchemas";
import { withApiErrors } from "../../../common/controllers/ApiErrorController";
import { getLocalizedProfile } from "../services/ProfileService";

export const getProfile = withApiErrors(async ({ params }) => {
    const lang = contentLanguage.safeParse(params.lang);
    if (!lang.success) {
        return Response.json({ error: "Invalid profile language." }, { status: 400 });
    }

    const profile = await getLocalizedProfile(lang.data);
    return profile ? Response.json(profile) : Response.json({ error: "Profile not found in this language." }, { status: 404 });
});
