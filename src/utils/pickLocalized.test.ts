import {describe, expect, it} from 'vitest'
import {pickLocalized} from './pickLocalized'

describe('pickLocalized', () => {
    it('shows English only in English, and only when translated', () => {
        const translated = {title: 'Over ons', title_en: 'About us'}

        expect(pickLocalized(translated, 'title', 'nl')).toBe('Over ons')
        expect(pickLocalized(translated, 'title', 'en')).toBe('About us')
        expect(pickLocalized({title: 'Over ons', title_en: null}, 'title', 'en')).toBe('Over ons')
    })

    it('is empty for a field that was left empty', () => {
        expect(pickLocalized({title: null, title_en: null}, 'title', 'nl')).toBe('')
    })
})
