import type {Agenda} from '@/types/agenda.ts'
import type {AgendaItem} from '@/types/agendaItem.ts'

export interface TimelineItem extends AgendaItem {
    agenda: Pick<Agenda, 'id' | 'slug' | 'name'>;
    start: Date;
    end: Date;
}

export interface TimelineDay {
    // yyyy-mm-dd in local time, also the anchor id.
    key: string;
    date: Date;
    items: TimelineItem[];
}

// The API sends "Y-m-d H:i:s" in Haven's own time; Safari won't parse the
// dashes with a space, slashes work everywhere.
export const parseApiDate = (value: string): Date => new Date(value.replace(/-/g, '/'))

export const dayKey = (date: Date): string => {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const startOfDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const addDays = (date: Date, days: number): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/**
 * Every item of every agenda as one list, soonest first, leaving out what
 * has already ended. An item in several agendas (it isn't, today) would
 * show once.
 */
export const flattenAgendas = (agendas: Agenda[], now: Date): TimelineItem[] => {
    const seen = new Set<number>()

    return agendas
        .flatMap((agenda) => (agenda.items || []).map((item) => ({
            ...item,
            agenda: {id: agenda.id, slug: agenda.slug, name: agenda.name},
            start: parseApiDate(item.start_date),
            end: parseApiDate(item.end_date),
        })))
        .filter((item) => item.end > now && !seen.has(item.id) && seen.add(item.id))
        .sort((a, b) => a.start.getTime() - b.start.getTime() || a.id - b.id)
}

/**
 * Items grouped by the day they start. Something that started before today
 * and is still going sits under today.
 */
export const groupByDay = (items: TimelineItem[], now: Date): TimelineDay[] => {
    const today = startOfDay(now)
    const days = new Map<string, TimelineDay>()

    for (const item of items) {
        const date = item.start < today ? today : startOfDay(item.start)
        const key = dayKey(date)

        if (!days.has(key)) days.set(key, {key, date, items: []})
        days.get(key)!.items.push(item)
    }

    return [...days.values()].sort((a, b) => a.date.getTime() - b.date.getTime())
}

export const isOngoing = (item: TimelineItem, now: Date): boolean => item.start <= now && item.end > now

/** "today", "tomorrow" or null for any other day. */
export const relativeDay = (date: Date, now: Date): 'today' | 'tomorrow' | null => {
    const key = dayKey(date)
    if (key === dayKey(now)) return 'today'
    if (key === dayKey(addDays(now, 1))) return 'tomorrow'
    return null
}

const sameName = (a: string, b: string): boolean => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase()

/**
 * Where an item comes from, for under its title: "Organisation · Agenda",
 * or just the agenda when the organisation has the same name (Meteor's
 * activities in the Meteor agenda read "Meteor", not "Meteor · Meteor").
 */
export const sourceLabel = (item: TimelineItem): string =>
    item.organisation && !sameName(item.organisation.name, item.agenda.name)
        ? `${item.organisation.name} · ${item.agenda.name}`
        : item.agenda.name

/**
 * The organisations worth a filter of their own, by name: one that would
 * show exactly what one of the agenda filters already shows (Meteor, whose
 * activities are all in the Meteor agenda), or simply everything, is left
 * out, so nothing is offered twice.
 */
export const organisationFilters = (items: TimelineItem[]): {id: number; name: string}[] => {
    const idsOf = (key: (item: TimelineItem) => string | number | undefined) => {
        const groups = new Map<string | number, number[]>()
        for (const item of items) {
            const k = key(item)
            if (k === undefined) continue
            if (!groups.has(k)) groups.set(k, [])
            groups.get(k)!.push(item.id)
        }
        return groups
    }

    const shown = new Set([...idsOf((item) => item.agenda.slug).values(), items.map((item) => item.id)].map((ids) => ids.join(',')))
    const names = new Map(items.flatMap((item) => item.organisation ? [[item.organisation.id, item.organisation.name] as const] : []))

    return [...idsOf((item) => item.organisation?.id)]
        .filter(([, ids]) => !shown.has(ids.join(',')))
        .map(([id]) => ({id: Number(id), name: names.get(Number(id))!}))
        .sort((a, b) => a.name.localeCompare(b.name))
}
