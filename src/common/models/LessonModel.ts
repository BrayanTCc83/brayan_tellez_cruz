import type { LocalizedIdentity } from "./LanguageModel";
import type { RichContent } from "./RichContentModel";
import type { SeoModel } from "./SeoModel";
import type { StrapiModel } from "./StrapiModel";

export interface LocalizedLessonModel extends StrapiModel, LocalizedIdentity {
    slug: string;
    order: number;
    isVisible: boolean;
    isPreview: boolean;
    title: string;
    description: string;
    duration: number | null;
    content: RichContent;
    youtubeUrl: string | null;
    seo: SeoModel | null;
}
