import type {Announcement} from '@/services/announcementService.ts'

// Which announcements this browser has closed, as "id:version" so an edit
// shows it again. Only a convenience: without storage they just show.
const KEY = 'haven:dismissed-announcements'

const keyOf = (announcement: Pick<Announcement, 'id' | 'version'>) => `${announcement.id}:${announcement.version ?? 0}`

const read = (): string[] => {
    try {
        const value = JSON.parse(localStorage.getItem(KEY) || '[]')
        return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : []
    } catch {
        return []
    }
}

export const isDismissed = (announcement: Pick<Announcement, 'id' | 'version'>): boolean => read().includes(keyOf(announcement))

/** Remembers $announcement as closed, forgetting ones no longer running. */
export const dismiss = (announcement: Pick<Announcement, 'id' | 'version'>, running: Pick<Announcement, 'id' | 'version'>[]): void => {
    const keep = new Set(running.map(keyOf))
    const next = [...read().filter((k) => keep.has(k)), keyOf(announcement)]
    try {
        localStorage.setItem(KEY, JSON.stringify([...new Set(next)]))
    } catch {
        // Private mode and the like: it stays closed until the page reloads.
    }
}
