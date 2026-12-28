import {useI18n} from 'vue-i18n'
import {pickLocalized} from '@/utils/pickLocalized.ts'

/**
 * Picks the text to show from a field and its `_en` twin, following the
 * chosen language.
 */
export const useLocalized = () => {
    const {locale} = useI18n()

    return (source: object, field: string): string => pickLocalized(source, field, locale.value)
}
