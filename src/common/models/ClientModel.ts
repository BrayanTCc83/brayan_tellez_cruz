import type { MediaModel } from "./MediaModel";
import type { StrapiModel } from "./StrapiModel";

export interface ClientModel extends StrapiModel {
    name: string;
    slug: string;
    logo: MediaModel | null;
    website: string | null;
}
