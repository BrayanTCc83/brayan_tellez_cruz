import { z } from "zod";
import { dateTime, language, slug, text } from "../../../../common/validations/contentSchemas";
import {
    profileEducation, profileExperience, profileFields, profileHobby, profileLabel, profileSkill,
    profileTranslation, spokenLanguage,
} from "../../../../common/validations/profileSchemas";
import { strapiRichContent } from "../../../common/validations/StrapiRichContent";

const publication = { publishedAt: dateTime.nullish() };
const label = profileLabel.extend({ ...publication, language: language.nullable() });
const labels = z.array(label).default([]);
const education = profileEducation.omit({ title: true, description: true }).extend({ ...publication, labels });
const experience = profileExperience.omit({ title: true, description: true }).extend({ ...publication, labels });
const skill = profileSkill.omit({ title: true, description: true }).extend({ ...publication, labels });
const hobby = profileHobby.omit({ title: true, description: true }).extend({ ...publication, labels });
const translation = profileTranslation.extend({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
    content: strapiRichContent,
});
const profile = profileFields.extend({
    featuredProject: slug.nullish().transform(value => value ?? null),
    translations: z.array(translation),
    education: z.array(education).default([]),
    experience: z.array(experience).default([]),
    skills: z.array(skill).default([]),
    hobbies: z.array(hobby).default([]),
    spokenLanguages: z.array(spokenLanguage.extend(publication)).default([]),
});
export const strapiProfileResponse = z.object({ data: z.array(profile).max(1) });
