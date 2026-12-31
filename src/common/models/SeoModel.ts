import type { MediaModel } from "./MediaModel";
import type { ComponentModel } from "./StrapiModel";

export interface SeoModel extends ComponentModel {
    title: string | null;
    description: string | null;
    keywords: string[];
    image: MediaModel | null;
}