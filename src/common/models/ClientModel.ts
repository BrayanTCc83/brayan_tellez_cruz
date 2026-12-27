import type { MediaModel } from "./MediaModel";
import type { StrapiErrorModel } from "./StrapiModel";

export interface ClientModel extends StrapiErrorModel {
    name: string;
    slug: string;
    logo: MediaModel | null;
    website: string | null;
}