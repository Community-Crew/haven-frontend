import {getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode} from 'libphonenumber-js'

// Mirrors App\Support\Phone on the backend: a number without a country code
// is Dutch. The backend is the one that decides what counts as real - this
// only helps the resident type it in.
export const DEFAULT_COUNTRY: CountryCode = 'NL'

export interface CountryOption {
    code: CountryCode
    name: string
    dial: string
    flag: string
}

const flag = (code: string) => String.fromCodePoint(...[...code].map(c => 0x1F1E6 + c.charCodeAt(0) - 65))

export function countryOptions(locale: string): CountryOption[] {
    const names = new Intl.DisplayNames([locale], {type: 'region'})

    return getCountries()
        .map(code => ({code, name: names.of(code) ?? code, dial: `+${getCountryCallingCode(code)}`, flag: flag(code)}))
        .sort((a, b) => a.name.localeCompare(b.name, locale))
}

export function dialCode(country: CountryCode): string {
    return `+${getCountryCallingCode(country)}`
}

/** A stored (E.164) number as country + national number, for editing. */
export function splitPhone(value: string | null | undefined): { country: CountryCode; national: string } {
    const parsed = value ? parsePhoneNumberFromString(value, DEFAULT_COUNTRY) : undefined

    if (!parsed?.country) {
        return {country: DEFAULT_COUNTRY, national: value ?? ''}
    }

    return {country: parsed.country, national: parsed.formatNational()}
}

/**
 * What's sent to the API. A number typed with its own country code (+44 or
 * 0044) wins over the picker. Something that doesn't parse is still sent
 * with the picked country code, so the backend rejects it with a message
 * instead of reading it as Dutch.
 */
export function joinPhone(country: CountryCode, national: string): string {
    const trimmed = national.trim()

    if (!trimmed) {
        return ''
    }

    const parsed = parsePhoneNumberFromString(trimmed, country)

    if (parsed) {
        return parsed.number
    }

    return trimmed.startsWith('+') ? trimmed : `${dialCode(country)}${trimmed.replace(/\D/g, '').replace(/^0+/, '')}`
}

export function isValidPhone(value: string): boolean {
    return !!parsePhoneNumberFromString(value, DEFAULT_COUNTRY)?.isValid()
}

/**
 * The number a wa.me link sends to, readable (+31 20 123 4567), so someone
 * whose WhatsApp didn't open can send the message by hand. Null for
 * anything that isn't a wa.me link.
 */
export function whatsAppNumber(url: string): string | null {
    try {
        const parsed = new URL(url)
        if (parsed.hostname !== 'wa.me') return null
        const digits = parsed.pathname.replace(/\D/g, '')
        if (!digits) return null
        return parsePhoneNumberFromString(`+${digits}`)?.formatInternational() ?? `+${digits}`
    } catch {
        return null
    }
}
