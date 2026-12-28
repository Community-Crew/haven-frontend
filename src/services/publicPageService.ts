import {publicApi} from "@/services/api.ts";
import type {BoardMember, PublicPage, PublicPageSummary} from "@/types/publicPage.ts";

// Public, edited by admins in Filament (Content → Public pages).
export const publicPageService = {
    // Every published page in order, without its content.
    getPages: async (): Promise<PublicPageSummary[]> => {
        const response = await publicApi.get('/pages');
        return response.data.data;
    },

    // Also finds a page by an address it used to have; its slug is then a
    // different one. Rejects with a 404 when there is no published page.
    getPage: async (slug: string): Promise<PublicPage> => {
        const response = await publicApi.get(`/pages/${encodeURIComponent(slug)}`);
        return response.data.data;
    },

    // Everyone whose position is marked public.
    getBoard: async (): Promise<BoardMember[]> => {
        const response = await publicApi.get('/board');
        return response.data.data;
    },
};
