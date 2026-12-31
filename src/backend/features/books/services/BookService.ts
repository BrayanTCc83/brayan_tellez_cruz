import type { BookModel } from "../../../../common/models/BookModel";
import { resolveMedia } from "../../../common/utils/resolveMedia";
import { getStrapiApiUrl } from "../../../utils/StrapiFetch";
import { queryBooks } from "../queries/BookQueries";

function normalizeIsbn(value: string | null): string | null {
    const isbn = value?.replace(/[\s-]/g, "").toUpperCase() ?? "";
    if (!/^(?:\d{9}[\dX]|97[89]\d{10})$/.test(isbn)) {
        return null;
    }

    const digits = [...isbn];
    const checksum = digits.reduce((sum, digit, index) => {
        const weight = digits.length === 10 ? 10 - index : index % 2 === 0 ? 1 : 3;
        return sum + (digit === "X" ? 10 : Number(digit)) * weight;
    }, 0);
    return checksum % (digits.length === 10 ? 11 : 10) === 0 ? isbn : null;
}

export function normalizeBook(book: BookModel, origin: string): BookModel {
    return {
        ...book,
        isbn: normalizeIsbn(book.isbn),
        cover: resolveMedia(book.cover, origin),
        authors: book.authors.map(author => ({ ...author, photo: resolveMedia(author.photo, origin) })),
    };
}

export async function listBooks(page: number, pageSize: number, search?: string) {
    const { data, meta } = await queryBooks(page, pageSize, search);
    const origin = getStrapiApiUrl().origin;
    return { data: data.map(book => normalizeBook(book, origin)), meta };
}

export async function findBook(slug: string) {
    const { data: [book] } = await queryBooks(1, 1, undefined, slug);
    if (book && book.slug !== slug) {
        throw new Error("Unexpected book slug");
    }
    return book ? normalizeBook(book, getStrapiApiUrl().origin) : null;
}
