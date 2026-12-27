import type { MediaModel } from "./MediaModel";
import type { StrapiModel } from "./StrapiModel";

export interface TechnologyModel extends StrapiModel {
    name: string;
    slug: string;
    icon: MediaModel | null;
    color: string | null;
}