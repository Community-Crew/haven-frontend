import {privateApi, publicApi} from "@/services/api.ts";
import type {FaqCategory} from "@/types/faq.ts";

export const faqService = {
    // Edited by admins in Filament (Content → FAQ). Only what everyone may read.
    getFaq: async (): Promise<FaqCategory[]> => {
        const response = await publicApi.get('/faq');
        return response.data.data;
    },

    // Requires auth. Also what is only for residents.
    getResidentFaq: async (): Promise<FaqCategory[]> => {
        const response = await privateApi.get('/user/faq');
        return response.data.data;
    },
};
