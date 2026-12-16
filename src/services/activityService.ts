import {privateApi} from './api.ts'

export type RegistrationRefusal = 'REGISTRATION_CLOSED' | 'REGISTRATION_NOT_ELIGIBLE'

/** The signed-in user's own registration for one activity. */
export interface MyRegistration {
    status: 'registered' | 'waitlisted' | null;
    waitlist_position: number | null;
    checked_in: boolean;
    can_cancel: boolean;
    refusal: RegistrationRefusal | null;
    spots_left: number | null;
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
    checked_in_at: string | null;
}

export const activityService = {
    registration: async (itemId: number): Promise<MyRegistration> => {
        const response = await privateApi.get(`/agenda-items/${itemId}/registration`)
        return response.data.data
    },

    register: async (itemId: number): Promise<MyRegistration> => {
        const response = await privateApi.post(`/agenda-items/${itemId}/registration`)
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
