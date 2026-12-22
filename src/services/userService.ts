import {privateApi} from './api.ts';
import type {UserSettings, UserSettingsUpdate} from '@/types/userSettings.ts';

export interface MembershipDocument {
    id: number;
    content: string;
}

export interface MembershipDocuments {
    statutes: MembershipDocument | null;
    rules: MembershipDocument | null;
}

export interface PhoneVerification {
    code: string;
    whatsapp_url: string;
    expires_at: string;
}

export interface PostalAddress {
    line: string;
    postal_code: string;
    city: string;
    country: string;
}

export interface MembershipApplication {
    phone: string;
    birth_date: string;
    postal_address?: PostalAddress;
    statutes_document_id: number;
    rules_document_id: number;
    documents_accepted: boolean;
}

export interface CalendarLink {
    url: string;
    // The same link as webcal://, which phones open as "subscribe".
    webcal_url: string;
}

export const userService = {
    getCurrentUser: async () => {
        const response = await privateApi.get('/user');

        return response.data?.data || response.data;
    },

    // Gives the resident a one-time code for their subletter; creating it
    // is the resident's OK.
    createSublet: async (startsOn: string, endsOn: string) => {
        const response = await privateApi.post('/user/sublet', {starts_on: startsOn, ends_on: endsOn});

        return response.data?.data || response.data;
    },

    // Ends the sublet now, or cancels an unused code.
    endSublet: async () => {
        await privateApi.delete('/user/sublet');
    },

    // Closes the account now; the data is removed on the returned
    // profile's anonymizes_at. The backend requires confirm: true.
    deleteAccount: async () => {
        const response = await privateApi.delete('/user', {data: {confirm: true}});

        return response.data?.data || response.data;
    },

    // Opens nothing itself: the caller sends the resident to whatsapp_url.
    startPhoneVerification: async (): Promise<PhoneVerification> => {
        const response = await privateApi.post('/user/phone-verification');
        return response.data.data;
    },

    // The Discord page to open. app: started in the iOS/Android app, so
    // Discord's redirect comes back to havenportal://discord.
    startDiscordLink: async (app: boolean): Promise<string> => {
        const response = await privateApi.post('/user/discord', {app});
        return response.data.data.url;
    },

    // Takes the Bewoner/Lid roles away; they stay in the server.
    unlinkDiscord: async () => {
        const response = await privateApi.delete('/user/discord');
        return response.data?.data || response.data;
    },

    activateAccount: async (code: string, phone: string) => {
        const response = await privateApi.post('/user/activate', {code, phone});

        return response.data?.data || response.data;
    },

    updateContactDetails: async (details: { phone?: string; birth_date?: string; postal_address?: PostalAddress }) => {
        const response = await privateApi.patch('/user/contact-details', details);

        return response.data?.data || response.data;
    },

    getMembershipDocuments: async (): Promise<MembershipDocuments> => {
        const response = await privateApi.get('/membership-documents');

        return response.data.data;
    },

    applyForMembership: async (application: MembershipApplication) => {
        const response = await privateApi.post('/user/membership-application', application);

        return response.data?.data || response.data;
    },

    // Made on first request; reset gives a new one and stops the old link.
    getCalendarLink: async (): Promise<CalendarLink> => {
        const response = await privateApi.get('/user/calendar-feed');
        return response.data.data;
    },

    resetCalendarLink: async (): Promise<CalendarLink> => {
        const response = await privateApi.post('/user/calendar-feed/reset');
        return response.data.data;
    },

    updateSettings: async (settings: UserSettingsUpdate): Promise<UserSettings> => {
        const response = await privateApi.patch('/user/settings', settings);

        return response.data?.data || response.data;
    }
}