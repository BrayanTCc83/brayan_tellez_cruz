import type { MediaModel } from "./MediaModel";
import type { ComponentModel } from "./StrapiModel";

export interface ContentBlock extends ComponentModel {
    __component: string;
}

export type TextMark =
    | "bold"
    | "italic"
    | "underline"
    | "strikethrough"
    | "code";

export type InlineNode =
    | { type: "text"; text: string; marks: TextMark[] }
    | { type: "link"; url: string; children: { text: string; marks: TextMark[] }[] };

export interface HeadingBlock extends ContentBlock {
    __component: "content.heading";
    level: 2 | 3 | 4 | 5 | 6;
    text: string;
}

export interface ParagraphBlock extends ContentBlock {
    __component: "content.paragraph";
    content: InlineNode[];
}

export interface ImageBlock extends ContentBlock {
    __component: "content.image";
    image: MediaModel;
    alt: string | null;
    caption: string | null;
}

export interface VideoBlock extends ContentBlock {
    __component: "content.video";
    url: string;
    caption: string | null;
}

export interface CodeBlock extends ContentBlock {
    __component: "content.code";
    language: string;
    code: string;
    filename: string | null;
}

export interface TableBlock extends ContentBlock {
    __component: "content.table";
    headers: string[];
    rows: string[][];
    caption: string | null;
}

export interface ListBlock extends ContentBlock {
    __component: "content.list";
    ordered: boolean;
    items: InlineNode[][];
}

export interface QuoteBlock extends ContentBlock {
    __component: "content.quote";
    content: InlineNode[];
    attribution: string | null;
}

export interface CalloutBlock extends ContentBlock {
    __component: "content.callout";
    variant: "info" | "warning" | "tip";
    title: string | null;
    content: InlineNode[];
}

export type RichContentBlock =
    | HeadingBlock
    | ParagraphBlock
    | ImageBlock
    | VideoBlock
    | CodeBlock
    | TableBlock
    | ListBlock
    | QuoteBlock
    | CalloutBlock;

export type RichContent = RichContentBlock[];
