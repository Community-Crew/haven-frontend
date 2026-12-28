// Dutch text plus an optional English translation (null = not translated,
// show the Dutch) - same split as the FAQ. See useLocalized().

export interface PublicPage {
    slug: string;
    title: string;
    title_en: string | null;
    summary: string | null;
    summary_en: string | null;
    // For the browser tab. Null: use the title.
    seo_title: string | null;
    seo_title_en: string | null;
    updated_at: string;
    blocks: PageBlock[];
}

type Text<Field extends string> = Record<Field | `${Field}_en`, string | null>

// Fields named content are HTML, rendered with sanitizeHtml(). A url is a
// path on this site or a web address - see openLink().
export type RichTextBlock = { type: 'rich_text' } & Text<'content'>
export type HeroBlock = { type: 'hero'; image_url: string | null; button_url: string | null } & Text<'title' | 'subtitle' | 'button_label'>
export type ImageTextBlock = { type: 'image_text'; image_url: string | null; image_side: 'left' | 'right' } & Text<'title' | 'content' | 'alt'>
export type GalleryBlock = { type: 'gallery'; image_urls: string[] } & Text<'title'>
export type CardItem = { icon: string | null; image_url: string | null; url: string | null } & Text<'title' | 'text'>
export type CardsBlock = { type: 'cards'; items: CardItem[] } & Text<'title'>
export type ButtonItem = { url: string; style: 'primary' | 'secondary' } & Text<'label'>
export type ButtonsBlock = { type: 'buttons'; items: ButtonItem[] }
export type QuoteBlock = { type: 'quote'; author: string | null } & Text<'text'>
export type VideoBlock = { type: 'video'; provider: 'youtube' | 'vimeo'; video_id: string } & Text<'title'>

// Live blocks: only their settings, the data comes from its own endpoint.
export type RoomsBlock = { type: 'rooms' } & Text<'title'>
export type AgendaBlock = { type: 'agenda'; agenda_id: number | null; limit: number } & Text<'title'>
export type BoardBlock = { type: 'board'; show: 'all' | 'board' | 'commissions' } & Text<'title'>
export type FaqBlock = { type: 'faq'; category_id: number | null; limit: number } & Text<'title'>

export type PageBlock =
    | RichTextBlock | HeroBlock | ImageTextBlock | GalleryBlock | CardsBlock | ButtonsBlock
    | QuoteBlock | VideoBlock | RoomsBlock | AgendaBlock | BoardBlock | FaqBlock

export interface BoardMember {
    name: string;
    title: string;
    // Null for the board itself, otherwise the commission's name.
    organisation: string | null;
}

export interface MenuItem {
    label: string;
    label_en: string | null;
    // Null when it only opens its submenu.
    url: string | null;
    children: MenuItem[];
}

export interface PublicSite {
    // Slug of the page shown at /, or null when there is none.
    home: string | null;
    header: MenuItem[];
    footer: MenuItem[];
}
