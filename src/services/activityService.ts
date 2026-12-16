import {privateApi} from './api.ts'
import type {RegistrationAnswers, RegistrationQuestion} from '@/types/agendaItem'

export type RegistrationRefusal = 'REGISTRATION_CLOSED' | 'REGISTRATION_NOT_ELIGIBLE'

/** The signed-in user's own registration for one activity. */
export interface MyRegistration {
    status: 'registered' | 'waitlisted' | null;
    waitlist_position: number | null;
    checked_in: boolean;
    can_cancel: boolean;
    refusal: RegistrationRefusal | null;
    spots_left: number | null;
    answers: RegistrationAnswers | null;
    // Organiser, commission or board: may see who's coming.
    can_manage: boolean;
}

export interface Participants {
    questions: RegistrationQuestion[];
    // Totals per choice and yes/no question, over who's signed up.
    summary: { id: string; label: string; counts: Record<string, number> }[];
    participants: {
        name: string;
        status: 'registered' | 'waitlisted';
        waitlist_position: number | null;
        signed_up_at: string;
        checked_in_at: string | null;
        answers: RegistrationAnswers;
    }[];
}

export interface CheckInActivity {
    id: number;
    title: string;
    start_date: string;
    end_date: string;
}

export interface UpcomingActivity {
    status: 'registered' | 'waitlisted';
    waitlist_position: number | null;
    checked_in: boolean;
    activity: {
        id: number;
        title: string;
        agenda_slug: string | null;
        start_date: string;
        end_date: string;
    };
}

export interface ActivityCheckIn {
    result: 'checked_in' | 'already_checked_in' | 'waitlisted' | 'not_registered' | 'invalid' | 'expired';
    name: string | null;
    kind: 'member' | 'resident' | null;
    is_resident: boolean | null;
    checked_in_at: string | null;
    // Their answers to questions shown at check-in, like a diet or an allergy.
    answers: { label: string; value: string | boolean }[];
}

export const activityService = {
    registration: async (itemId: number): Promise<MyRegistration> => {
        const response = await privateApi.get(`/agenda-items/${itemId}/registration`)
        return response.data.data
    },

    register: async (itemId: number, answers: RegistrationAnswers = {}): Promise<MyRegistration> => {
        const response = await privateApi.post(`/agenda-items/${itemId}/registration`, {answers})
        return response.data.data
    },

    updateAnswers: async (itemId: number, answers: RegistrationAnswers): Promise<MyRegistration> => {
        const response = await privateApi.patch(`/agenda-items/${itemId}/registration`, {answers})
        return response.data.data
    },

    participants: async (itemId: number): Promise<Participants> => {
        const response = await privateApi.get(`/agenda-items/${itemId}/participants`)
        return response.data.data
    },

    checkInActivities: async (): Promise<CheckInActivity[]> => {
        const response = await privateApi.get('/activities/check-in')
        return response.data.data
    },

    cancel: async (itemId: number): Promise<MyRegistration> => {
        const response = await privateApi.delete(`/agenda-items/${itemId}/registration`)
        return response.data.data
    },

    mine: async (): Promise<UpcomingActivity[]> => {
        const response = await privateApi.get('/activities/me')
        return response.data.data
    },

    checkIn: async (itemId: number, code: string): Promise<ActivityCheckIn> => {
        const response = await privateApi.post(`/agenda-items/${itemId}/check-in`, {code})
        return response.data.data
    },
}
