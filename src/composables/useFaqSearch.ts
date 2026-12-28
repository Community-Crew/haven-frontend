import {computed, ref, type Ref} from 'vue'
import type {FaqCategory} from '@/types/faq.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import {sanitizeHtml} from '@/utils/sanitizeHtml.ts'

// For searching: the answer's text without its HTML.
const plainText = (html: string) =>
    new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''

/**
 * The FAQ in the chosen language, narrowed down to a category or a search.
 * Shared by the residents' FAQ and the public one.
 */
export const useFaqSearch = (categories: Ref<FaqCategory[]>) => {
    const localized = useLocalized()

    const search = ref('')
    const activeCategory = ref<number | null>(null)

    // Searching ignores the category filter, so nothing is hidden behind it.
    const visibleCategories = computed(() => {
        const query = search.value.trim().toLowerCase()

        return categories.value
            .filter(category => query || activeCategory.value === null || category.id === activeCategory.value)
            .map(category => ({
                id: category.id,
                icon: category.icon,
                title: localized(category, 'title'),
                flowchart: category.flowchart?.length ? category.flowchart : null,
                questions: category.questions
                    .map(question => ({
                        id: question.id,
                        question: localized(question, 'question'),
                        answer: sanitizeHtml(localized(question, 'answer')),
                    }))
                    .filter(question => !query || `${question.question} ${plainText(question.answer)}`.toLowerCase().includes(query)),
            }))
            .filter(category => category.questions.length || (!query && category.flowchart))
    })

    return {search, activeCategory, visibleCategories, localized}
}
