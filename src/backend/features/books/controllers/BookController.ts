import { catalogDetail, catalogList } from "../../../common/controllers/CatalogController";
import { findBook, listBooks } from "../services/BookService";

export const getBooks = catalogList((_lang, page, pageSize, search) => listBooks(page, pageSize, search));
export const getBook = catalogDetail((_lang, slug) => findBook(slug));
