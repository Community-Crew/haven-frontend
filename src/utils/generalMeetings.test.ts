import {describe, expect, it} from 'vitest'
import {isLive} from './generalMeetings'

describe('isLive', () => {
    const start = '2026-12-28T19:30:00'

    it('opens an hour before the start', () => {
        expect(isLive(start, new Date('2026-12-28T18:29:00'))).toBe(false)
        expect(isLive(start, new Date('2026-12-28T18:31:00'))).toBe(true)
    })

    it('stays live until the end of that day', () => {
        expect(isLive(start, new Date('2026-12-28T23:59:00'))).toBe(true)
        expect(isLive(start, new Date('2026-12-29T00:01:00'))).toBe(false)
    })
})
