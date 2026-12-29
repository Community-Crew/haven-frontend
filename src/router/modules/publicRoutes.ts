import type {RouteRecordRaw} from "vue-router";

export const publicRoutes: Array<RouteRecordRaw> = [
    {
        path: '/',
        component: () => import('@/layouts/PublicLayout.vue'),
        // Was missing this - without it the router guard treated "/" as a
        // private route, which (once the privacy-policy gate started
        // running on every non-public route) caused an authenticated,
        // not-yet-accepted visitor to bounce between "/" and the accept
        // page forever.
        // websiteOnly: the iOS and Android apps don't have these pages; they
        // show the portal's appRoute instead (utils/websiteRoutes.ts).
        meta: {isPublic: true, websiteOnly: true},
        children: [
            {
                path: '',
                name: 'public.home',
                component: () => import('@/views/public/HomeView.vue'),
                meta: {appRoute: 'home.index'},
            },
            {
                path: 'faq',
                name: 'public.faq',
                component: () => import('@/views/public/PublicFaqView.vue'),
                meta: {appRoute: 'faq.index'},
            },
            {
                path: 'page-preview/:id(\\d+)',
                name: 'public.page-preview',
                component: () => import('@/views/public/PagePreviewView.vue'),
                props: true,
            },
            {
                // Made by admins, e.g. /about-us. Fixed routes win from
                // this one; the API's PublicPage::RESERVED_SLUGS keeps
                // pages off their addresses - add new top-level routes there.
                path: ':slug([a-z0-9-]+)',
                name: 'public.page',
                component: () => import('@/views/public/PublicPageView.vue'),
                props: true,
            },
        ],
    },
    {
        // Not among the pages above: the iOS and Android apps have this one.
        path: '/privacy-policy',
        component: () => import('@/layouts/PublicLayout.vue'),
        meta: {isPublic: true},
        children: [
            {
                path: '',
                name: 'public.privacy-policy',
                component: () => import('@/views/public/PrivacyPolicyView.vue'),
            },
        ],
    },
]