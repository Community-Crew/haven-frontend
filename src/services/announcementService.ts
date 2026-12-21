import {privateApi} from "@/services/api.ts";

export interface Announcement {
    id: number;
    title: string;
    body: string | null;
    starts_on: string;
    ends_on: string;
    // Changes on every edit, so an edited announcement shows again.
    version: number | null;
}

export const announcementService = {
    // The board's announcements running today, in the user's language.
    getCurrent: async (): Promise<Announcement[]> => {
        const response = await privateApi.get('/announcements');
        return response.data.data;
    },
};
