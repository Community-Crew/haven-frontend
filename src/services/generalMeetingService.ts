import {privateApi} from './api.ts'
import type {BallotSlot, GeneralMeeting, GeneralMeetingSummary} from '@/types/generalMeeting.ts'

/** The API's message for a refused action (422), if it sent one. */
export const apiMessage = (error: any): string | null =>
    error?.response?.status === 422 ? error.response.data?.message ?? null : null

export const generalMeetingService = {
    // Active members only (the API answers 403 to anyone else).
    list: async (): Promise<GeneralMeetingSummary[]> => {
        const response = await privateApi.get('/general-meetings')
        return response.data.data
    },

    get: async (id: number | string): Promise<GeneralMeeting> => {
        const response = await privateApi.get(`/general-meetings/${id}`)
        return response.data.data
    },

    // Taking part online, when the board opened voting in the app.
    joinOnline: async (id: number): Promise<void> => {
        await privateApi.post(`/general-meetings/${id}/remote`)
    },

    leaveOnline: async (id: number): Promise<void> => {
        await privateApi.delete(`/general-meetings/${id}/remote`)
    },

    vote: async (ballotId: number, slot: string, choice: string): Promise<BallotSlot[]> => {
        const response = await privateApi.post(`/general-meeting-ballots/${ballotId}/votes`, {slot, choice})
        return response.data.data.slots
    },
}
