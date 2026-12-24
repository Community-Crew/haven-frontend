/** A general meeting (ALV) as the members' list shows it. */
export interface GeneralMeetingSummary {
    id: number;
    title: string;
    starts_at: string;
    location: string | null;
    attended: boolean;
    has_agenda: boolean;
    has_minutes: boolean;
    minutes_url: string | null;
}

export type AgendaItemType = 'info' | 'proposal' | 'statute_amendment' | 'dissolution' | 'election'

export type BallotOutcome = 'adopted' | 'rejected' | 'no_quorum' | 'elected' | 'next_round' | 'lot_needed'

export interface AgendaItemResult {
    outcome: BallotOutcome;
    elected: string | null;
    by_lot: boolean;
    round: number;
    acclamation: boolean;
    for: number | null;
    against: number | null;
    blank: number;
    candidates: { name: string; votes: number }[];
    by_mail: number;
    summary: string;
}

export interface GeneralMeetingAgendaItem {
    number: number;
    title: string;
    description: string | null;
    type: AgendaItemType;
    document_url: string | null;
    candidates: string[];
    result: AgendaItemResult | null;
}

/** One vote someone can cast: their own, or one for a member who gave them a proxy. */
export interface BallotSlot {
    key: string;
    on_behalf_of: string | null;
    voted: boolean;
}

/** A vote open in the app right now (statutes art. 15.5). */
export interface OpenBallot {
    id: number;
    title: string;
    round: number;
    secret: boolean;
    options: { value: string; label: string }[];
    slots: BallotSlot[];
}

export interface GeneralMeeting {
    id: number;
    title: string;
    starts_at: string;
    location: string | null;
    advance_voting: { email: string; from: string; until: string } | null;
    minutes_url: string | null;
    electronic_voting: {
        conditions: string | null;
        // Whether members can take part from elsewhere at all, or only in the room.
        online_allowed: boolean;
        join_online: boolean;
        attending: boolean;
        online: boolean;
        stream_url: string | null;
    } | null;
    open_ballots: OpenBallot[];
    agenda: GeneralMeetingAgendaItem[];
}
