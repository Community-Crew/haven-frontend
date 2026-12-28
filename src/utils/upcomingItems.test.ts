import {describe, expect, it} from 'vitest'
import {upcomingItems} from './upcomingItems'
import type {Agenda} from '@/types/agenda'

const item = (id: number, start: string, end: string) =>
    ({id, title: `${id}`, description: '', short_description: null, image_url: null, start_date: start, end_date: end})

const agendas: Agenda[] = [
    {id: 1, slug: 'a', name: 'A', items: [item(1, '2026-12-01 20:00:00', '2026-12-01 22:00:00'), item(2, '2026-12-05 20:00:00', '2026-12-05 22:00:00')]},
    {id: 2, slug: 'b', name: 'B', items: [item(3, '2026-12-03 20:00:00', '2026-12-03 22:00:00'), item(4, '2026-12-02 12:00:00', '2026-12-02 23:00:00')]},
]
const now = new Date(2026, 11, 2, 15)

describe('upcomingItems', () => {
    it('merges agendas in time order, keeping what is still going on', () => {
        expect(upcomingItems(agendas, null, 10, now).map(i => i.id)).toEqual([4, 3, 2])
    })

    it('can stick to one agenda and a maximum', () => {
        expect(upcomingItems(agendas, 1, 10, now).map(i => i.id)).toEqual([2])
        expect(upcomingItems(agendas, null, 1, now).map(i => i.id)).toEqual([4])
    })
})
