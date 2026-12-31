import type { MediaModel } from "./MediaModel";
import type { StrapiModel } from "./StrapiModel";

export interface BookAuthorModel extends StrapiModel {
    name: string;
    slug: string;
    photo: MediaModel | null;
    website: string | null;
}
