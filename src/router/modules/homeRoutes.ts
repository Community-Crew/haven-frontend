import type {RouteRecordRaw} from "vue-router";


export const homeRoutes: Array<RouteRecordRaw> = [
    {
        path: '/dashboard',
        children: [
            {
                // "/dashboard" itself has no component of its own (every
                // module re-declares it only as a parent), so it rendered an
                // empty page.
                path: '',
                redirect: {name: 'home.index'},
            },
            {
                // The agenda is the home page. home.index stays as the name
                // everything redirects to ("go home"), and old links to
                // /dashboard/home keep working.
                path: 'home',
                name: 'home.index',
                redirect: {name: 'agenda.index'},
            }
        ],
    },
]
