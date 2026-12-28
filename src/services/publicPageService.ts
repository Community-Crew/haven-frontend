import {publicApi} from "@/services/api.ts";
import type {BoardMember, PublicPage, PublicSite} from "@/types/publicPage.ts";

// Public, edited by admins in Filament (Content → Public pages).
export const publicPageService = {
    // The menus and which page is the home page - see usePublicSite().
    getSite: async (): Promise<PublicSite> => {
        const response = await publicApi.get('/site');
        return response.data.data;
    },

    // Also finds a page by an address it used to have; its slug is then a
    // different one. Rejects with a 404 when there is no published page.
    getPage: async (slug: string): Promise<PublicPage> => {
        const response = await publicApi.get(`/pages/${encodeURIComponent(slug)}`);
        return response.data.data;
    },

    // Includes unpublished changes; rejects when the link expired.
    getPreview: async (id: string, signature: { expires: string; signature: string }): Promise<PublicPage> => {
        const response = await publicApi.get(`/page-previews/${encodeURIComponent(id)}`, {params: signature});
        return response.data.data;
    },

    // Everyone whose position is marked public.
    getBoard: async (): Promise<BoardMember[]> => {
        const response = await publicApi.get('/board');
        return response.data.data;
    },
};
