// Mirrors the backend's SubletResource (GET /user → sublet).
export interface Sublet {
    id: number
    // Whether the current user is the resident subletting their unit, or
    // the subletter living there.
    role: 'resident' | 'subletter'
    // One-time code for the subletter; only for the resident, until used.
    code?: string
    starts_on: string
    // Last day, inclusive.
    ends_on: string
    claimed: boolean
    subletter_name?: string | null
    // The resident's own access is paused while this is true.
    running: boolean
}
