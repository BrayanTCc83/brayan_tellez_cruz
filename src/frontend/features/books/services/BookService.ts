import { book, bookPage } from "../../../../common/validations/bookSchemas";
import { CatalogRequestError, getCatalog } from "../../../common/services/CatalogService";

export function getBooks(url: URL, lang: string | undefined) {
    return getCatalog(url, lang, "books", bookPage);
}

export async function getBook(url: URL, lang: string | undefined, slug: string | undefined) {
    const result = await getCatalog(url, lang, "books", book, { slug });
    if (result.slug !== slug) {
        throw new CatalogRequestError(502);
    }
    return result;
}
