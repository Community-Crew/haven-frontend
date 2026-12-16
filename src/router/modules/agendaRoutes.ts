import type {RouteRecordRaw} from "vue-router";


export const agendaRoutes: Array<RouteRecordRaw> = [
    {
        path: '/dashboard',
        children: [
            {
                path: 'agenda',
                name: 'agenda.index',
                component: () => import('@/views/dashboard/agendas/AgendasView.vue'),

            },
            {
                path: 'agenda/:agendaSlug/items/:itemId',
                name: 'agenda.item',
                component: () => import('@/views/dashboard/agendas/AgendaItemView.vue'),
            },
            {
                // The API decides who may see it (organiser, commission, board).
                path: 'agenda/:agendaSlug/items/:itemId/participants',
                name: 'agenda.item.participants',
                component: () => import('@/views/dashboard/agendas/ActivityParticipantsView.vue'),
            }
        ]
    }

]