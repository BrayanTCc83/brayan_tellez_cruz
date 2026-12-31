import { contentLanguage } from "../../../common/validations/contentSchemas";

export function getPageLanguage(value: string | undefined) {
    return contentLanguage.safeParse(value).data;
}
