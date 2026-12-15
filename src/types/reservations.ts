export interface ReservationCheck {
    type: 'check_in' | 'check_out';
    verification_status: 'pending' | 'verified' | 'rejected';
    occurred_at: string;
    image_urls: string[];
    rejection_note: string | null;
}

export interface ReservationNote {
    body: string;
    created_at: string;
}

export interface Reservation {
    id: number;
    start_at: string;
    end_at: string;
    // Last moment a check-out is accepted (an hour after end_at, or 08:00
    // the next morning for a reservation ending at 24:00). Older backends
    // don't send it.
    check_out_until?: string;
    name: string;
    room_id: number;
    status?: string;
    organisation?: any;
    user_name?: string;
    checks?: ReservationCheck[];
    notes?: ReservationNote[];
}

export interface MissedPhotosReservation {
    id: number;
    name: string;
    room_name: string | null;
    start_at: string;
    end_at: string;
    missing: Array<'check_in' | 'check_out'>;
}

export interface ReservationPayload {
    room_id: number;
    name: string;
    start_at: string;
    end_at: string;
    share_name: boolean;
    pow_challenge?: string;
    pow_nonce?: number;
    rules_accepted_hash?: string;
}

export interface ReservationQueryParams {
    status?: string;
    room_slug?: string;
    start_at?: string;
    end_at?: string;
    start_date?: string;
    end_date?: string;
    page?: number;
}

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface PaginatedReservations {
    data: Reservation[];
    meta: PaginationMeta;
}