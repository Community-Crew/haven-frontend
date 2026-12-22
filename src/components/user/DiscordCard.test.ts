import {describe, expect, it, vi, beforeEach} from 'vitest'
import {createSSRApp, reactive} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {createI18n} from 'vue-i18n'
import nl from '@/locales/nl.json'

// Server-rendered like SubletCard.test.ts; the store and router are stubs.
const store = reactive({profile: null as any, fetchProfile: vi.fn()})
vi.mock('@/stores/profile', () => ({useProfileStore: () => store}))
vi.mock('vue-router', () => ({useRoute: () => ({query: {}}), useRouter: () => ({replace: vi.fn()})}))
vi.mock('@/services/userService', () => ({userService: {startDiscordLink: vi.fn(), unlinkDiscord: vi.fn()}}))

const {default: DiscordCard} = await import('./DiscordCard.vue')

async function render(): Promise<string> {
    const app = createSSRApp(DiscordCard)
    app.use(createI18n({legacy: false, locale: 'nl', messages: {nl}}))
    const html = await renderToString(app)
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
}

const withDiscord = (discord: object) => ({discord: {available: true, eligible: true, linked: false, username: null, ...discord}})

describe('DiscordCard', () => {
    beforeEach(() => {
        store.profile = null
    })

    it('offers a resident or member to link', async () => {
        store.profile = withDiscord({})

        expect(await render()).toContain('Koppel Discord')
    })

    it('shows the linked account and an unlink button', async () => {
        store.profile = withDiscord({linked: true, username: 'janklaas'})

        const text = await render()
        expect(text).toContain('Gekoppeld als janklaas')
        expect(text).toContain('Ontkoppelen')
        expect(text).not.toContain('Koppel Discord')
    })

    it('stays hidden for someone who may not join', async () => {
        store.profile = withDiscord({eligible: false})

        expect((await render()).trim()).toBe('')
    })

    it('stays hidden while Discord is not set up', async () => {
        store.profile = withDiscord({available: false})

        expect((await render()).trim()).toBe('')
    })
})
