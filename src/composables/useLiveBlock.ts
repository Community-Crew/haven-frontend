import {onMounted, ref, type Ref} from 'vue'

/**
 * Loads what a live block shows. A block that can't load is left out rather
 * than breaking the page around it.
 */
export const useLiveBlock = <T>(load: () => Promise<T[]>) => {
    const items = ref([]) as Ref<T[]>
    const isLoading = ref(true)

    onMounted(async () => {
        try {
            items.value = await load()
        } catch (error) {
            console.error('Could not load a live block:', error)
        } finally {
            isLoading.value = false
        }
    })

    return {items, isLoading}
}
