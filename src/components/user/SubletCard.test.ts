import {describe, expect, it, vi, beforeEach} from 'vitest'
import {createSSRApp, reactive} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {createI18n} from 'vue-i18n'
import nl from '@/locales/nl.json'
import type {Sublet} from '@/types/sublet'

// Rendered with Vue's server renderer, so no DOM or extra test tooling is
// needed; the store is replaced by a plain reactive profile.
const store = reactive({profile: null as any, createSublet: vi.fn(), endSublet: vi.fn()})
vi.mock('@/stores/profile', () => ({useProfileStore: () => store}))

const {default: SubletCard} = await import('./SubletCard.vue')

const today = new Date().toISOString().slice(0, 10)
const inDays = (days: number) => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return date.toISOString().slice(0, 10)
}

const resident = (sublet: Sublet | null = null) => ({
    is_activated: true,
    is_former_resident: false,
    unit: {id: 1, building: 'Pollux', floor: '4', unit: '2', subunit: null},
    sublet,
})

async function render(): Promise<string> {
    const app = createSSRApp(SubletCard)
    app.use(createI18n({legacy: false, locale: 'nl', messages: {nl}}))
    const html = await renderToString(app)
    // Text only, so assertions don't depend on markup or whitespace.
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
}

describe('SubletCard', () => {
    beforeEach(() => {
        store.profile = null
    })

    it('offers a resident only a small link to set up a sublet', async () => {
        store.profile = resident()

        const text = await render()

        expect(text).toContain('Kamer tijdelijk onderverhuren?')
        expect(text).not.toContain('Eerste dag')
        expect(text).not.toContain('Code aanmaken')
    })

    it('shows the code to share while nobody used it', async () => {
        store.profile = resident({
            id: 1, role: 'resident', code: '3F9A-0C21', starts_on: today, ends_on: inDays(30), claimed: false, running: false,
        })

        const text = await render()

        expect(text).toContain('3F9A-0C21')
        expect(text).toContain('Code delen')
        expect(text).toContain('heeft de code nog niet gebruikt')
        expect(text).toContain('Code intrekken')
        expect(text).not.toContain('Code aanmaken')
    })

    it('tells the resident their account is paused while it runs', async () => {
        store.profile = resident({
            id: 1, role: 'resident', starts_on: today, ends_on: inDays(30), claimed: true, subletter_name: 'Sam de Vries', running: true,
        })

        const text = await render()

        expect(text).toContain('Sam de Vries huurt je kamer onder')
        expect(text).toContain('gepauzeerd')
        expect(text).toContain('Onderverhuur beëindigen')
        expect(text).not.toContain('Code delen')
    })

    it('tells a subletter when their sublet starts, without the resident controls', async () => {
        store.profile = {
            ...resident({id: 1, role: 'subletter', starts_on: inDays(7), ends_on: inDays(60), claimed: true, running: false}),
        }

        const text = await render()

        expect(text).toContain('Je huurt deze kamer onder van')
        expect(text).not.toContain('beëindigen')
        expect(text).not.toContain('Code aanmaken')
    })

    it('tells a subletter until when they can use the app once it runs', async () => {
        store.profile = resident({id: 1, role: 'subletter', starts_on: today, ends_on: inDays(60), claimed: true, running: true})

        expect(await render()).toContain('Daarna stopt je toegang')
    })

    it('stays hidden for someone who cannot sublet', async () => {
        store.profile = {is_activated: false, is_former_resident: false, unit: null, sublet: null}

        expect((await render()).trim()).toBe('')
    })
})
