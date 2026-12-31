import type { BookAuthorModel } from "./BookAuthorModel";
import type { BookGenreModel } from "./BookGenreModel";
import type { LanguageModel } from "./LanguageModel";
import type { MediaModel } from "./MediaModel";
import type { StrapiModel } from "./StrapiModel";

export interface BookModel extends StrapiModel {
    title: string;
    originalTitle: string | null;
    slug: string;
    authors: BookAuthorModel[];
    cover: MediaModel | null;
    isbn: string | null;
    publisher: string | null;
    publicationYear: number | null;
    pages: number | null;
    language: LanguageModel;
    genres: BookGenreModel[];
}
