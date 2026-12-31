import { z } from "zod";
import { contentLanguage, slug } from "../../../../common/validations/contentSchemas";
import { withApiErrors } from "../../../common/controllers/ApiErrorController";
import { catalogDetail, catalogList } from "../../../common/controllers/CatalogController";
import { findCourse, findLesson, listCourses } from "../services/CourseService";

const lessonParams = z.object({ lang: contentLanguage, slug, lesson: slug });
export const getCourses = catalogList(listCourses);
export const getCourse = catalogDetail(findCourse);

export const getLesson = withApiErrors(async ({ params }) => {
    const result = lessonParams.safeParse(params);
    if (!result.success) {
        return Response.json({ error: "Invalid lesson request." }, { status: 400 });
    }

    const { lang, slug, lesson } = result.data;
    const data = await findLesson(lang, slug, lesson);
    return data ? Response.json(data) : Response.json({ error: "Lesson not found." }, { status: 404 });
});
