<script setup lang="ts">
import {computed, ref} from 'vue'
import {useProfileStore} from '@/stores/profile'
import {logout} from '@/services/keycloak'
import AppLayout from "@/layouts/AppLayout.vue"
import ContactDetailsCard from "@/components/user/ContactDetailsCard.vue"
import MembershipCard from "@/components/user/MembershipCard.vue"
import DeleteAccountCard from "@/components/user/DeleteAccountCard.vue"
import SubletCard from "@/components/user/SubletCard.vue"
import ConnectionsCard from "@/components/user/ConnectionsCard.vue"
import type {AgendaDesign, Locale, Theme, UserSettingsUpdate} from '@/types/userSettings.ts'

const profileStore = useProfileStore()

const userProfile = computed(() => profileStore.profile)

const locales: { value: Locale, label: string }[] = [
  {value: 'nl', label: 'Nederlands'},
  {value: 'en', label: 'English'},
]
const themes: Theme[] = ['system', 'light', 'dark']
const agendaDesigns: AgendaDesign[] = ['new', 'classic']

const settingsError = ref(false)

async function updateSetting(changes: UserSettingsUpdate) {
  settingsError.value = false
  try {
    await profileStore.updateSettings(changes)
  } catch (error) {
    console.error('Could not save settings:', error)
    settingsError.value = true
  }
}

const formattedActivationDate = computed(() => {
  if (!userProfile.value?.activated_at) return '—'

  const date = new Date(userProfile.value.activated_at)
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

async function handleLogout() {
  try {
    await logout()
  } catch (error) {
    console.error('Logout operation failed:', error)
  }
}
</script>

<template>
  <AppLayout>
    <div class="max-w-4xl mx-auto space-y-8">

      <div>
        <h2 class="text-2xl font-black text-haven-blue dark:text-haven-white md:text-3xl">
          {{ $t('profile.title') }}
        </h2>
        <p class="text-xs md:text-sm text-haven-blue/70 dark:text-haven-white/70 font-medium">
          {{ $t('profile.subtitle') }}
        </p>
      </div>

      <!--
        Desktop: profile, pass and settings on the left, what you fill in
        or connect on the right. Mobile: the same, one column, in DOM order
        (settings after connections, deleting and logging out last).
      -->
      <div class="grid grid-cols-1 gap-6 md:grid-cols-3 md:grid-rows-[auto_1fr_auto] md:items-start">

        <div class="min-w-0 space-y-4 md:col-start-1 md:row-start-1">
          <div
              class="bg-white/40 dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm text-center flex flex-col items-center">
            <div
                class="h-20 w-20 rounded-full bg-haven-blue/5 dark:bg-white/10 border-2 border-haven-blue/10 dark:border-white/10 flex items-center justify-center text-haven-blue dark:text-haven-white font-black text-2xl mb-4 shadow-inner">
              {{ userProfile?.name?.charAt(0) || 'U' }}
            </div>
            <h2 class="w-full text-xl font-black text-haven-blue dark:text-haven-white [overflow-wrap:anywhere]">
              {{ userProfile?.name || 'Resident User' }}
            </h2>
            <p class="text-xs md:text-sm text-haven-blue/60 dark:text-white/60 font-semibold mb-3 w-full [overflow-wrap:anywhere]">
              {{ userProfile?.email }}
            </p>
            <p class="text-xs md:text-sm text-haven-blue/60 dark:text-white/60 font-semibold">
              Since: {{ formattedActivationDate }}
            </p>
          </div>

          <!-- Colour of the pass itself: blue for members, yellow for residents. -->
          <router-link v-if="userProfile?.pass_kind" :to="{name: 'user.member-card'}"
                       class="flex items-center justify-between gap-4 px-6 py-4 rounded-2xl font-black text-sm shadow-sm"
                       :class="userProfile.pass_kind === 'member' ? 'bg-haven-blue text-haven-white' : 'bg-haven-yellow text-haven-blue'">
            <span>{{ $t('member_card.show') }}</span>
            <span class="text-xs tracking-widest">{{ userProfile.pass_kind === 'member' ? $t('member_card.kind.member') : $t('member_card.kind.resident') }} →</span>
          </router-link>
          <router-link v-if="userProfile?.can_check_member_cards || userProfile?.can_check_in_activities" :to="{name: 'user.member-card.scan'}"
                       class="flex items-center justify-between gap-4 px-6 py-4 rounded-2xl bg-haven-yellow text-haven-blue font-black text-sm shadow-sm">
            <span>{{ $t('member_card.scan.open') }}</span>
            <span aria-hidden="true">→</span>
          </router-link>

          <div class="bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-white/60 dark:bg-white/5">
              <h3 class="font-black text-sm text-haven-blue dark:text-haven-white tracking-wide uppercase">
                {{ $t('profile.unit_title') }}
              </h3>
            </div>

            <div class="divide-y divide-gray-100 dark:divide-white/10 px-6 py-2 text-xs md:text-sm text-haven-blue/80 dark:text-white/80 font-medium">
              <div class="grid grid-cols-[6rem_1fr] py-2 items-center">
                <span class="text-haven-blue/50 dark:text-white/50 font-semibold">{{ $t('profile.unit.building') }}</span>
                <span
                    class="font-black text-haven-blue dark:text-haven-white bg-haven-blue/5 dark:bg-white/10 border border-haven-blue/10 dark:border-white/10 px-2 py-0.5 rounded-lg w-max font-mono text-xs">
                  {{ userProfile?.unit?.building ?? $t('general.not_applicable') }}
                </span>
              </div>
              <div class="grid grid-cols-[6rem_1fr] py-2 items-center">
                <span class="text-haven-blue/50 dark:text-white/50 font-semibold">{{ $t('profile.unit.floor') }}</span>
                <span
                    class="font-black text-haven-blue dark:text-haven-white bg-haven-blue/5 dark:bg-white/10 border border-haven-blue/10 dark:border-white/10 px-2 py-0.5 rounded-lg w-max font-mono text-xs">
                  {{ userProfile?.unit?.floor ?? $t('general.not_applicable') }}
                </span>
              </div>
              <div class="grid grid-cols-[6rem_1fr] py-2 items-center">
                <span class="text-haven-blue/50 dark:text-white/50 font-semibold">{{ $t('profile.unit.unit') }}</span>
                <span
                    class="font-black text-haven-blue dark:text-haven-white bg-haven-blue/5 dark:bg-white/10 border border-haven-blue/10 dark:border-white/10 px-2 py-0.5 rounded-lg w-max font-mono text-xs">
                  {{ userProfile?.unit?.unit ?? $t('general.not_applicable') }} {{ userProfile?.unit?.subunit ?? '' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="min-w-0 space-y-6 md:col-span-2 md:col-start-2 md:row-span-2 md:row-start-1">
          <ContactDetailsCard/>
          <MembershipCard/>
          <SubletCard/>
          <ConnectionsCard/>
        </div>

        <div class="min-w-0 md:col-start-1 md:row-start-2">
          <div class="bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-white/60 dark:bg-white/5">
              <h3 class="font-black text-sm text-haven-blue dark:text-haven-white tracking-wide uppercase">
                {{ $t('profile.settings_title') }}
              </h3>
            </div>

            <div class="divide-y divide-gray-100 dark:divide-white/10 px-6 py-2 text-xs md:text-sm">
              <div class="space-y-2 py-3">
                <span class="block text-haven-blue/50 dark:text-white/50 font-semibold">{{ $t('profile.settings.language') }}</span>
                <div class="flex flex-wrap gap-2">
                  <button
                      v-for="option in locales"
                      :key="option.value"
                      type="button"
                      @click="updateSetting({locale: option.value})"
                      :aria-pressed="userProfile?.settings?.locale === option.value"
                      class="px-3 py-1.5 rounded-lg text-xs font-black border transition-colors cursor-pointer"
                      :class="userProfile?.settings?.locale === option.value
                        ? 'bg-haven-blue text-white border-haven-blue dark:bg-haven-yellow dark:text-haven-blue dark:border-haven-yellow'
                        : 'bg-haven-blue/5 text-haven-blue border-haven-blue/10 hover:bg-haven-blue/10 dark:bg-white/10 dark:text-haven-white dark:border-white/10 dark:hover:bg-white/20'"
                  >
                    {{ option.label }}
                  </button>
                </div>
              </div>

              <div class="space-y-2 py-3">
                <span class="block text-haven-blue/50 dark:text-white/50 font-semibold">{{ $t('profile.settings.theme') }}</span>
                <div class="flex flex-wrap gap-2">
                  <button
                      v-for="theme in themes"
                      :key="theme"
                      type="button"
                      @click="updateSetting({theme})"
                      :aria-pressed="userProfile?.settings?.theme === theme"
                      class="px-3 py-1.5 rounded-lg text-xs font-black border transition-colors cursor-pointer"
                      :class="userProfile?.settings?.theme === theme
                        ? 'bg-haven-blue text-white border-haven-blue dark:bg-haven-yellow dark:text-haven-blue dark:border-haven-yellow'
                        : 'bg-haven-blue/5 text-haven-blue border-haven-blue/10 hover:bg-haven-blue/10 dark:bg-white/10 dark:text-haven-white dark:border-white/10 dark:hover:bg-white/20'"
                  >
                    {{ $t(`profile.settings.theme_${theme}`) }}
                  </button>
                </div>
              </div>

              <div class="space-y-2 py-3">
                <span class="block text-haven-blue/50 dark:text-white/50 font-semibold">{{ $t('profile.settings.agenda_design') }}</span>
                <div class="flex flex-wrap gap-2">
                  <button
                      v-for="design in agendaDesigns"
                      :key="design"
                      type="button"
                      @click="updateSetting({preferences: {agenda_design: design}})"
                      :aria-pressed="profileStore.preferences.agenda_design === design"
                      class="px-3 py-1.5 rounded-lg text-xs font-black border transition-colors cursor-pointer"
                      :class="profileStore.preferences.agenda_design === design
                        ? 'bg-haven-blue text-white border-haven-blue dark:bg-haven-yellow dark:text-haven-blue dark:border-haven-yellow'
                        : 'bg-haven-blue/5 text-haven-blue border-haven-blue/10 hover:bg-haven-blue/10 dark:bg-white/10 dark:text-haven-white dark:border-white/10 dark:hover:bg-white/20'"
                  >
                    {{ $t(`profile.settings.agenda_design_${design}`) }}
                  </button>
                </div>
              </div>
            </div>

            <p v-if="settingsError" class="px-6 pb-4 text-xs font-bold text-haven-red">
              {{ $t('profile.settings.save_failed') }}
            </p>
          </div>
        </div>

        <div class="min-w-0 md:col-span-2 md:col-start-2 md:row-start-3">
          <DeleteAccountCard/>
        </div>

        <div class="min-w-0 md:col-start-1 md:row-start-3">
          <button
            @click="handleLogout"
            type="button"
            class="w-full min-h-11 px-4 rounded-xl border border-red-200 text-xs font-black text-red-700 hover:bg-red-50 active:bg-red-100 dark:border-haven-red/40 dark:text-haven-pink dark:hover:bg-haven-red/10 dark:active:bg-haven-red/20 transition-colors cursor-pointer"
        >
          {{ $t('general.logout') }}
        </button>
        </div>
      </div>

    </div>
  </AppLayout>
</template>

<style scoped>
</style>