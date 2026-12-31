import type { StrapiModel } from "./StrapiModel";

export interface BookGenreModel extends StrapiModel {
    title: string;
    description: string | null;
}
