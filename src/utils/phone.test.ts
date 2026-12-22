import {describe, expect, it} from 'vitest'
import {countryOptions, isValidPhone, joinPhone, splitPhone, whatsAppNumber} from './phone'

describe('joinPhone', () => {
    it('reads a number without a country code as the picked country', () => {
        expect(joinPhone('NL', '06 31415926')).toBe('+31631415926')
        expect(joinPhone('DE', '0151 27384910')).toBe('+4915127384910')
    })

    it('lets a typed country code win over the picker', () => {
        expect(joinPhone('NL', '+44 7911 123456')).toBe('+447911123456')
    })

    it('keeps the picked country code on a number that does not parse', () => {
        expect(joinPhone('DE', '12')).toBe('+4912')
    })

    it('is empty for an empty field', () => {
        expect(joinPhone('NL', '  ')).toBe('')
    })
})

describe('splitPhone', () => {
    it('splits a stored number into country and national number', () => {
        expect(splitPhone('+4915127384910')).toEqual({country: 'DE', national: '01512 7384910'})
        expect(splitPhone('+31631415926')).toEqual({country: 'NL', national: '06 31415926'})
    })

    it('starts in the Netherlands without a number', () => {
        expect(splitPhone(null)).toEqual({country: 'NL', national: ''})
    })
})

describe('isValidPhone', () => {
    it('accepts real numbers and rejects incomplete ones', () => {
        expect(isValidPhone('+31631415926')).toBe(true)
        expect(isValidPhone('+31612')).toBe(false)
    })
})

describe('countryOptions', () => {
    it('lists countries with their dial code', () => {
        const options = countryOptions('nl')
        expect(options.find(o => o.code === 'NL')).toMatchObject({name: 'Nederland', dial: '+31', flag: '🇳🇱'})
        expect(options.length).toBeGreaterThan(200)
    })
})

describe('whatsAppNumber', () => {
    it('reads the number from a wa.me link', () => {
        expect(whatsAppNumber('https://wa.me/31201234567?text=HAVEN-ABC123')).toBe('+31 20 123 4567')
    })

    it('ignores other links', () => {
        expect(whatsAppNumber('https://example.com/31201234567')).toBeNull()
        expect(whatsAppNumber('not a url')).toBeNull()
    })
})
