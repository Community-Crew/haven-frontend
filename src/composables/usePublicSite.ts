import {ref} from 'vue'
import {publicPageService} from '@/services/publicPageService.ts'
import type {PublicSite} from '@/types/publicPage.ts'

const site = ref<PublicSite>({home: null, header: [], footer: []})
const isLoaded = ref(false)
let loading: Promise<void> | null = null

const load = async () => {
    try {
        site.value = await publicPageService.getSite()
    } catch (error) {
        // Without menus and a home page the rest still works. Tried again
        // when the next public page opens.
        console.error('Could not load the menus:', error)
        loading = null
    } finally {
        isLoaded.value = true
    }
}

/** The menus and home page: loaded once, shared by the layout and /. */
export const usePublicSite = () => {
    loading ??= load()

    return {site, isLoaded}
}
