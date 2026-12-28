import {expect, it} from 'vitest'
import {createMemoryHistory, createRouter} from 'vue-router'
import {appRouteFor, websiteUrlFor} from './websiteRoutes.ts'
import {publicRoutes} from '@/router/modules/publicRoutes.ts'

const router = createRouter({
    history: createMemoryHistory(),
    routes: [...publicRoutes, {path: '/dashboard', component: {}}, {path: '/:rest(.*)*', component: {}}],
})

it.each([
    ['/', 'home.index', null],
    ['/faq?category=2', 'faq.index', null],
    ['/contact', 'home.index', 'https://havencommunity.nl/contact'],
    ['/privacy-policy', null, null],
    ['/dashboard', null, null],
])('shows %s in the app as %s', (path, appRoute, websiteUrl) => {
    const to = router.resolve(path)

    expect(appRouteFor(to)).toBe(appRoute)
    expect(websiteUrlFor(to)).toBe(websiteUrl)
})
