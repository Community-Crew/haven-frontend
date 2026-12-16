import type {RouteRecordRaw} from "vue-router";
import {useProfileStore} from "@/stores/profile.ts";

export const userRoutes: Array<RouteRecordRaw> = [
    {
        path: '/dashboard',
        children: [
            {
                path: 'profile',
                name: 'user.profile',
                component: () => import('@/views/dashboard/user/ProfileView.vue')
            },
            {
                // Beneficiaries and ereleden who moved out are members too,
                // see the former-resident rule in the router guard.
                path: 'member-card',
                name: 'user.member-card',
                component: () => import('@/views/dashboard/user/MemberCardView.vue')
            },
            {
                path: 'member-card/scan',
                name: 'user.member-card.scan',
                component: () => import('@/views/dashboard/user/MemberCardScanView.vue'),
                // The API refuses anyone else too; this just keeps them off
                // a camera page that can't do anything for them.
                beforeEnter: () => {
                    const profile = useProfileStore().profile
                    return profile?.can_check_member_cards || profile?.can_check_in_activities ? true : {name: 'user.profile'}
                },
            },
            {
                path: 'activate',
                name: 'user.activate',
                component: () => import('@/views/dashboard/user/ActivateView.vue'),
                // Does NOT bypass the privacy-policy gate - that check takes
                // priority over activation, so an unaccepted user is sent to
                // accept it first even if they arrived via a QR-code deep
                // link (?code=...); the router guard preserves that link via
                // history so it isn't lost, just delayed.
                meta: { bypassActivationCheck: true }
            },
            {
                path: 'privacy-policy/accept',
                name: 'user.privacy-policy-accept',
                component: () => import('@/views/dashboard/user/PrivacyPolicyAcceptView.vue'),
                // Reached before activation is checked (see router guard),
                // so a not-yet-activated user can still clear this gate too.
                meta: { bypassActivationCheck: true }
            }
        ]
    }
]