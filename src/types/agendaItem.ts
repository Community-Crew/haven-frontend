export interface AgendaItem {
    id: number;
    title: string;
    description: string;
    short_description: string | null;
    image_url: string | null;
    start_date: string;
    end_date: string;
    host?: string;
    agenda_id?: number;
    // Null when people don't sign up for this one.
    registration?: AgendaItemRegistrationInfo | null;
}

export type RegistrationAudience = 'residents' | 'members' | 'everyone'

export interface AgendaItemRegistrationInfo {
    audience: RegistrationAudience;
    capacity: number | null;
    registered_count: number;
    spots_left: number | null;
    waitlist_count: number;
    deadline: string | null;
    is_open: boolean;
}