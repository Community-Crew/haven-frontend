import {Preferences} from '@capacitor/preferences'
import {privateApi} from './api.ts'

export type PassKind = 'member' | 'resident'

/** Who a pass belongs to: on the pass itself, and what a scan shows. */
export interface PassHolder {
    kind: PassKind | null;
    name: string;
    is_resident: boolean;
    is_member: boolean;
    member_number: number | null;
    member_type: string | null;
    membership_status: string | null;
    has_voting_rights: boolean;
    is_beneficiary: boolean;
    is_honorary: boolean;
    member_since: string | null;
}

/** The Haven pass: for residents (BEWONER) and active members (LID). */
export interface MemberCard extends PassHolder {
    kind: PassKind;
    code: {
        algorithm: 'TOTP_SHA1';
        secret: string;
        period: number;
        digits: number;
        pattern: string;
    };
    wallets?: { google: boolean; apple: boolean };
}

export interface MemberCardCheck {
    result: 'valid' | 'invalid' | 'expired' | 'inactive';
    message: string;
    repeat: boolean;
    member: PassHolder | null;
}

// Kept on the device so the card still works without a connection, e.g. in
// a basement or at a busy event. Cleared on logout.
const STORAGE_KEY = 'member_card'

export const memberCardService = {
    get: async (): Promise<MemberCard | null> => {
        try {
            const response = await privateApi.get('/user/member-card')
            await Preferences.set({key: STORAGE_KEY, value: JSON.stringify(response.data.data)})

            return response.data.data
        } catch (error: any) {
            if (error.response?.status === 404) {
                await memberCardService.forget()
                return null
            }
            // Offline or the API is down: fall back to the stored card.
            const stored = await memberCardService.stored()
            if (stored) return stored
            throw error
        }
    },

    stored: async (): Promise<MemberCard | null> => {
        const {value} = await Preferences.get({key: STORAGE_KEY})
        return value ? JSON.parse(value) : null
    },

    forget: async (): Promise<void> => {
        await Preferences.remove({key: STORAGE_KEY})
    },

    reset: async (): Promise<MemberCard> => {
        const response = await privateApi.post('/user/member-card/reset')
        await Preferences.set({key: STORAGE_KEY, value: JSON.stringify(response.data.data)})

        return response.data.data
    },

    check: async (code: string): Promise<MemberCardCheck> => {
        const response = await privateApi.post('/member-card/check', {code})

        return response.data.data
    },

    googleWalletUrl: async (): Promise<string> => {
        const response = await privateApi.post('/user/member-card/google-wallet')

        return response.data.data.url
    },
}
