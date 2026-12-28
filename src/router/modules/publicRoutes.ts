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
        meta: {isPublic: true},
        children: [
            {
                path: '',
                name: 'public.home',
                component: () => import('@/views/public/HomeView.vue'),
            },
            {
                path: 'faq',
                name: 'public.faq',
                component: () => import('@/views/public/PublicFaqView.vue'),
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
        path: '/privacy-policy',
        name: 'public.privacy-policy',
        component: () => import('@/views/public/PrivacyPolicyView.vue'),
        meta: {isPublic: true},
    },
]