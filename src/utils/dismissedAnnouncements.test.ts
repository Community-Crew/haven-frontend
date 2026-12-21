import {beforeEach, describe, expect, it, vi} from 'vitest'
import {dismiss, isDismissed} from './dismissedAnnouncements.ts'

describe('dismissed announcements', () => {
    // The tests run in Node, which has no localStorage of its own.
    beforeEach(() => {
        const store = new Map<string, string>()
        vi.stubGlobal('localStorage', {
            getItem: (key: string) => store.get(key) ?? null,
            setItem: (key: string, value: string) => store.set(key, value),
            clear: () => store.clear(),
        })
    })

    it('remembers a closed announcement until it is edited', () => {
        const borrel = {id: 1, version: 100}
        dismiss(borrel, [borrel])

        expect(isDismissed(borrel)).toBe(true)
        expect(isDismissed({id: 1, version: 200})).toBe(false)
        expect(isDismissed({id: 2, version: 100})).toBe(false)
    })

    it('forgets announcements that are no longer running', () => {
        dismiss({id: 1, version: 1}, [{id: 1, version: 1}])
        dismiss({id: 2, version: 1}, [{id: 2, version: 1}])

        expect(isDismissed({id: 1, version: 1})).toBe(false)
        expect(isDismissed({id: 2, version: 1})).toBe(true)
    })

    it('survives rubbish in storage', () => {
        localStorage.setItem('haven:dismissed-announcements', '{nope')

        expect(isDismissed({id: 1, version: 1})).toBe(false)
    })
})
