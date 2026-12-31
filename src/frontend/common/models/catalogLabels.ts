const labels = {
    es: { books: "Libros", reviews: "Reseñas", emptyBooks: "No hay libros disponibles.", emptyReviews: "No hay reseñas disponibles en este idioma.", missing: "Este contenido no está disponible.", failed: "No se pudo cargar el contenido.", invalid: "La búsqueda o la página solicitada no es válida.", previous: "Anterior", next: "Siguiente", edition: "Idioma de la edición", original: "Título original", publisher: "Editorial", year: "Año de edición", pages: "Páginas", genres: "Géneros", authors: "Autoría", spoilers: "Esta reseña contiene spoilers.", spoilerNotice: "Aviso de spoilers", rating: "Calificación", readingDate: "Fecha de lectura" },
    en: { books: "Books", reviews: "Reviews", emptyBooks: "No books are available.", emptyReviews: "No reviews are available in this language.", missing: "This content is unavailable.", failed: "Content could not be loaded.", invalid: "The requested search or page is invalid.", previous: "Previous", next: "Next", edition: "Edition language", original: "Original title", publisher: "Publisher", year: "Publication year", pages: "Pages", genres: "Genres", authors: "Authors", spoilers: "This review contains spoilers.", spoilerNotice: "Spoiler warning", rating: "Rating", readingDate: "Reading date" },
    zh: { books: "图书", reviews: "书评", emptyBooks: "暂无图书。", emptyReviews: "暂无此语言的书评。", missing: "此内容暂不可用。", failed: "无法加载内容。", invalid: "搜索或页码无效。", previous: "上一页", next: "下一页", edition: "版本语言", original: "原标题", publisher: "出版社", year: "出版年份", pages: "页数", genres: "类型", authors: "作者", spoilers: "这篇书评包含剧透。", spoilerNotice: "剧透提示", rating: "评分", readingDate: "阅读日期" },
};

export function getCatalogLabels(lang: string) {
    return lang === "en" ? labels.en : lang === "zh" ? labels.zh : labels.es;
}
