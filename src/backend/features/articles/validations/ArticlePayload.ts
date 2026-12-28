import { z } from "zod";
import type { InlineNode, RichContentBlock } from "../../../../common/models/RichContentModel";
import { articleFields, articlePage, articleTranslationFields } from "../../../../common/validations/articleSchemas";
import { content, dateTime, httpUrl, media, seo, text } from "../../../../common/validations/contentSchemas";

const blockMarks = ["bold", "italic", "underline", "strikethrough", "code"] as const;
const inlineText = z.object({
    type: z.literal("text"),
    text,
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    underline: z.boolean().optional(),
    strikethrough: z.boolean().optional(),
    code: z.boolean().optional(),
});
const children = z.array(z.discriminatedUnion("type", [
    inlineText,
    z.object({ type: z.literal("link"), url: httpUrl, children: z.array(inlineText) }),
]));
const listItem = z.object({ type: z.literal("list-item"), children });
const blocks = z.array(z.discriminatedUnion("type", [
    z.object({ type: z.literal("paragraph"), children }),
    z.object({ type: z.literal("heading"), level: z.literal([1, 2, 3, 4, 5, 6]), children }),
    z.object({ type: z.literal("image"), image: media.partial({ id: true }) }),
    z.object({ type: z.literal("list"), format: z.enum(["ordered", "unordered"]), children: z.array(listItem) }),
    z.object({ type: z.literal("quote"), children }),
    z.object({ type: z.literal("code"), children }),
]));

function normalizeText(node: z.infer<typeof inlineText>) {
    return { text: node.text, marks: blockMarks.filter(mark => node[mark]) };
}

function normalizeInline(nodes: z.infer<typeof children>): InlineNode[] {
    return nodes.map(node => node.type === "text"
        ? { type: "text", ...normalizeText(node) }
        : { type: "link", url: node.url, children: node.children.map(normalizeText) });
}

function plainText(nodes: z.infer<typeof children>): string {
    return nodes.map(node => node.type === "text" ? node.text : node.children.map(child => child.text).join("")).join("");
}

const normalizedBlocks = blocks.transform(value => value.map((block, index): RichContentBlock => {
    const id = index + 1;
    switch (block.type) {
        case "heading":
            return { id, __component: "content.heading", level: block.level === 1 ? 2 : block.level, text: plainText(block.children) };
        case "paragraph":
            return { id, __component: "content.paragraph", content: normalizeInline(block.children) };
        case "image":
            return { id, __component: "content.image", image: { ...block.image, id: block.image.id ?? id }, alt: block.image.alternativeText, caption: block.image.caption };
        case "list":
            return { id, __component: "content.list", ordered: block.format === "ordered", items: block.children.map(item => normalizeInline(item.children)) };
        case "quote":
            return { id, __component: "content.quote", content: normalizeInline(block.children), attribution: null };
        case "code":
            return { id, __component: "content.code", code: plainText(block.children), language: "text", filename: null };
    }
}));

const translationSummary = articleTranslationFields.extend({
    documentId: text.min(1),
    publishedAt: dateTime.nullable(),
});
const translationDetail = translationSummary.extend({
    content: z.union([content, normalizedBlocks]),
    seo: seo.nullish().transform(value => value ?? null),
});
const parent = articleFields.extend({ translations: z.array(translationSummary) });
export const strapiArticlePage = articlePage.extend({ data: z.array(parent) });
export const strapiArticleDetail = z.object({
    data: z.array(parent.extend({ translations: z.array(translationDetail) })).max(1),
});
