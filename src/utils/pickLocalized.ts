/** English falls back to the Dutch text where nothing was translated. */
export const pickLocalized = (source: object, field: string, locale: string): string => {
    const texts = source as Record<string, unknown>
    const text = (locale === 'en' && texts[`${field}_en`]) || texts[field]

    return typeof text === 'string' ? text : ''
}
