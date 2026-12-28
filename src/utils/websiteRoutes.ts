import type {RouteLocationNormalized} from 'vue-router'

const WEBSITE_URL = 'https://havencommunity.nl'

type Target = Pick<RouteLocationNormalized, 'matched' | 'meta' | 'fullPath'>

const isWebsiteOnly = (to: Target) => to.matched.some(record => record.meta.websiteOnly === true)

/**
 * The iOS and Android apps are the residents' portal, without the public
 * website: the portal route to show instead, or null for a route the app has.
 */
export const appRouteFor = (to: Target): string | null =>
    isWebsiteOnly(to) ? (to.meta.appRoute as string | undefined) ?? 'home.index' : null

/**
 * For a link in the app to a public page the portal has nothing like, such
 * as /contact: its address on the website.
 */
export const websiteUrlFor = (to: Target): string | null =>
    isWebsiteOnly(to) && !to.meta.appRoute ? WEBSITE_URL + to.fullPath : null
