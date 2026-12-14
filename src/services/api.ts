import axios, {type InternalAxiosRequestConfig} from "axios";
import {authState} from "@/services/keycloak.ts";
import router from "@/router"; // 🎯 1. Import your router instance
import {useProfileStore} from "@/stores/profile"; // 🎯 2. Import your profile store

export const publicApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000,
    headers: {'Content-Type': 'application/json'},
});

export const privateApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});

privateApi.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        if (authState.isAuthenticated && authState.token) {
            config.headers.Authorization = `Bearer ${authState.token}`
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

privateApi.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const errorData = error.response?.data;

        if (status === 401) {
            console.error('Unauthorized! The token might be invalid or expired.');
        }

        if (status === 403) {
            if (errorData?.errors === 'ACCOUNT_NOT_ACTIVATED') {
                console.warn('User account is not activated. Redirecting to activation screen...');

                const profileStore = useProfileStore();
                if (profileStore.profile) {
                    profileStore.profile.is_activated = false;
                }

                // Former residents stay on their profile rather than being
                // asked for a registration code.
                if (!profileStore.isFormerResident && router.currentRoute.value.name !== 'user.activate') {
                    router.push({name: 'user.activate'});
                }
            } else if (errorData?.errors === 'PRIVACY_POLICY_NOT_ACCEPTED') {
                console.warn('Privacy policy was updated and needs to be re-accepted. Redirecting...');

                const profileStore = useProfileStore();
                if (profileStore.profile) {
                    profileStore.profile.privacy_policy_accepted = false;
                }

                if (router.currentRoute.value.name !== 'user.privacy-policy-accept') {
                    router.push({name: 'user.privacy-policy-accept'});
                }
            } else if (errorData?.errors === 'ACCOUNT_PAUSED_FOR_SUBLET' || errorData?.errors === 'SUBLET_NOT_STARTED') {
                // Their unit is sublet (or their sublet hasn't started): the
                // sublet card on the profile says why and until when.
                const profileStore = useProfileStore();
                profileStore.fetchProfile();

                if (router.currentRoute.value.name !== 'user.profile') {
                    router.push({name: 'user.profile'});
                }
            } else {
                console.error('Permission Denied: You do not have the required role or access right for this.');
            }
        }
        return Promise.reject(error);
    }
);