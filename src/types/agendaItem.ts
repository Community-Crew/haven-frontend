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
    // Who organises it: a commission, café Meteor, ...
    organisation?: { id: number; name: string; slug: string } | null;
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
    questions: RegistrationQuestion[];
}

export interface RegistrationQuestion {
    id: string;
    label: string;
    // boolean is a tick box; required then means it must be ticked.
    type: 'short' | 'long' | 'choice' | 'boolean';
    options: string[];
    required: boolean;
    // Shown to whoever checks people in at the door.
    show_at_check_in: boolean;
}

export type RegistrationAnswers = Record<string, string | boolean>