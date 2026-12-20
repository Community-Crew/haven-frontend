import {describe, expect, it} from 'vitest'
import type {Agenda} from '@/types/agenda.ts'
import {dayKey, flattenAgendas, groupByDay, isOngoing, organisationFilters, parseApiDate, relativeDay, sourceLabel} from './agendaTimeline.ts'

const item = (id: number, start: string, end: string) => ({
    id,
    title: `Item ${id}`,
    description: '',
    short_description: null,
    image_url: null,
    start_date: start,
    end_date: end,
})

const agendas: Agenda[] = [
    {id: 1, slug: 'cafe', name: 'Café', items: [item(1, '2026-12-22 20:00:00', '2026-12-22 23:00:00'), item(2, '2026-12-20 10:00:00', '2026-12-20 12:00:00')]},
    {id: 2, slug: 'activiteiten', name: 'Activiteiten', items: [item(3, '2026-12-21 19:00:00', '2026-12-21 21:00:00'), item(4, '2026-12-19 22:00:00', '2026-12-21 02:00:00')]},
]

// Sunday 20 December 2026, 15:00.
const now = new Date(2026, 11, 20, 15, 0)

describe('agenda timeline', () => {
    it('parses the API date format as local time', () => {
        expect(parseApiDate('2026-12-22 20:30:00')).toEqual(new Date(2026, 11, 22, 20, 30))
    })

    it('lists everything not yet ended, soonest first', () => {
        const items = flattenAgendas(agendas, now)

        expect(items.map((i) => i.id)).toEqual([4, 3, 1])
        expect(items[0]!.agenda.slug).toBe('activiteiten')
    })

    it('groups by day, putting what is still going under today', () => {
        const days = groupByDay(flattenAgendas(agendas, now), now)

        expect(days.map((d) => [d.key, d.items.map((i) => i.id)])).toEqual([
            ['2026-12-20', [4]],
            ['2026-12-21', [3]],
            ['2026-12-22', [1]],
        ])
    })

    it('knows what is on now and which days are today and tomorrow', () => {
        const [ongoing, later] = flattenAgendas(agendas, now)

        expect(isOngoing(ongoing!, now)).toBe(true)
        expect(isOngoing(later!, now)).toBe(false)
        expect(relativeDay(new Date(2026, 11, 20), now)).toBe('today')
        expect(relativeDay(new Date(2026, 11, 21), now)).toBe('tomorrow')
        expect(relativeDay(new Date(2026, 11, 22), now)).toBeNull()
        expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    })

    describe('with organisations', () => {
        const org = (id: number, name: string) => ({id, name, slug: name.toLowerCase()})
        const meteor = org(1, 'Meteor')
        const crew = org(2, 'Haven Crew')
        const vestide = org(3, 'Vestide')
        const later = '2026-12-30 23:00:00'
        const withOrg = (id: number, organisation: ReturnType<typeof org>) => ({...item(id, '2026-12-30 20:00:00', later), organisation})

        const items = flattenAgendas([
            {id: 1, slug: 'meteor', name: 'Meteor', items: [withOrg(1, meteor), withOrg(2, meteor)]},
            {id: 2, slug: 'vestide', name: 'Vestide', items: [withOrg(3, vestide)]},
            {id: 3, slug: 'events', name: 'Events', items: [withOrg(4, crew), withOrg(5, crew), withOrg(6, meteor)]},
        ], now)

        it('leaves out an organisation filter that repeats an agenda filter', () => {
            const onlyOwnAgenda = flattenAgendas([
                {id: 1, slug: 'meteor', name: 'Meteor', items: [withOrg(1, meteor)]},
                {id: 2, slug: 'vestide', name: 'Vestide', items: [withOrg(3, vestide)]},
                {id: 3, slug: 'events', name: 'Events', items: [withOrg(4, crew), withOrg(5, vestide)]},
            ], now)

            expect(organisationFilters(onlyOwnAgenda).map((o) => o.name)).toEqual(['Haven Crew', 'Vestide'])
            expect(organisationFilters(items).map((o) => o.name)).toEqual(['Haven Crew', 'Meteor'])
        })

        it('offers no organisation filter that just shows everything', () => {
            const one = flattenAgendas([
                {id: 1, slug: 'a', name: 'A', items: [withOrg(1, crew)]},
                {id: 2, slug: 'b', name: 'B', items: [withOrg(2, crew)]},
            ], now)

            expect(organisationFilters(one)).toEqual([])
        })

        it('names the organisation only when it differs from the agenda', () => {
            const byId = new Map(items.map((i) => [i.id, i]))

            expect(sourceLabel(byId.get(1)!)).toBe('Meteor')
            expect(sourceLabel(byId.get(6)!)).toBe('Meteor · Events')
            expect(sourceLabel(flattenAgendas([{id: 9, slug: 'x', name: 'X', items: [item(9, '2026-12-30 20:00:00', later)]}], now)[0]!)).toBe('X')
        })
    })
})
