import { book, bookPage } from "../../../../common/validations/bookSchemas";
import { CatalogRequestError, getCatalog } from "../../../common/services/CatalogService";

export function getBooks(searchParams: URLSearchParams, lang: string | undefined) {
    return getCatalog(lang, "books", bookPage, { searchParams });
}

export async function getBook(lang: string | undefined, slug: string | undefined) {
    const result = await getCatalog(lang, "books", book, { detail: { slug } });
    if (result.slug !== slug) {
        throw new CatalogRequestError(502);
    }
    return result;
}
