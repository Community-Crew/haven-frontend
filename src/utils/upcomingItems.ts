import type {Agenda} from '@/types/agenda.ts'
import type {AgendaItem} from '@/types/agendaItem.ts'

/** "Y-m-d H:i:s" from the API; Safari only parses it with slashes. */
export const parseApiDate = (date: string): Date => new Date(date.replace(/-/g, '/'))

/** The first activities still to come (or going on), across the agendas. */
export const upcomingItems = (agendas: Agenda[], agendaId: number | null, limit: number, now = new Date()): AgendaItem[] =>
    agendas
        .filter(agenda => agendaId === null || agenda.id === agendaId)
        .flatMap(agenda => agenda.items)
        .filter(item => parseApiDate(item.end_date) >= now)
        .sort((a, b) => a.start_date.localeCompare(b.start_date))
        .slice(0, limit)
