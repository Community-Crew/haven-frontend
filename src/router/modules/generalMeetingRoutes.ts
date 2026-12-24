import type {RouteRecordRaw} from "vue-router";

export const generalMeetingRoutes: Array<RouteRecordRaw> = [
    {
        path: '/dashboard',
        children: [
            {
                path: 'general-meetings',
                name: 'general-meetings.index',
                component: () => import('@/views/dashboard/general-meetings/GeneralMeetingsView.vue'),
            },
            {
                path: 'general-meetings/:id',
                name: 'general-meetings.show',
                component: () => import('@/views/dashboard/general-meetings/GeneralMeetingView.vue'),
            },
        ]
    }
]
