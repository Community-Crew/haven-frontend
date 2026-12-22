<script setup lang="ts">
import {computed, ref} from 'vue'
import {useProfileStore} from '@/stores/profile'
import AppLayout from "@/layouts/AppLayout.vue"
import ContactDetailsCard from "@/components/user/ContactDetailsCard.vue"
import MembershipCard from "@/components/user/MembershipCard.vue"
import DeleteAccountCard from "@/components/user/DeleteAccountCard.vue"
import SubletCard from "@/components/user/SubletCard.vue"
import ConnectionsCard from "@/components/user/ConnectionsCard.vue"
import type {AgendaDesign, Locale, Theme, UserSettingsUpdate} from '@/types/userSettings.ts'

const profileStore = useProfileStore()

const userProfile = computed(() => profileStore.profile)
const canScan = computed(() => !!userProfile.value?.can_check_member_cards || !!userProfile.value?.can_check_in_activities)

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
        Desktop: two columns that each stack on their own (no shared rows,
        so neither leaves a gap for the other). Mobile: the columns dissolve
        (display: contents) and order-N interleaves them into one list:
        profile (with pass), unit (with the sublet link when there's no
        sublet), details, membership, an open sublet, connections, settings,
        delete account. Logging out lives in the navigation (AppLayout).
      -->
      <div class="flex flex-col gap-6 md:grid md:grid-cols-3 md:items-start">

        <div class="contents md:flex md:flex-col md:gap-6 md:min-w-0">
          <div
              class="order-1 bg-white/40 dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm text-center flex flex-col items-center">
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

            <div v-if="userProfile?.pass_kind || canScan" class="mt-5 w-full space-y-2">
              <!-- Colour of the pass itself: blue for members, yellow for
                   residents. The ring keeps the blue one visible on the dark
                   theme's blue page. -->
              <router-link v-if="userProfile?.pass_kind" :to="{name: 'user.member-card'}"
                           class="flex items-center justify-between gap-3 min-h-11 px-4 rounded-xl font-black text-xs md:text-sm shadow-sm"
                           :class="userProfile.pass_kind === 'member'
                             ? 'bg-haven-blue text-haven-white ring-1 ring-inset ring-white/25'
                             : 'bg-haven-yellow text-haven-blue'">
                <span>{{ $t('member_card.show') }}</span>
                <span class="text-[10px] md:text-xs tracking-widest">{{ userProfile.pass_kind === 'member' ? $t('member_card.kind.member') : $t('member_card.kind.resident') }} →</span>
              </router-link>
              <router-link v-if="canScan" :to="{name: 'user.member-card.scan'}"
                           class="flex items-center justify-between gap-3 min-h-11 px-4 rounded-xl border border-haven-blue/15 dark:border-white/15 text-haven-blue dark:text-haven-white font-black text-xs md:text-sm hover:bg-haven-blue/5 dark:hover:bg-white/10">
                <span>{{ $t('member_card.scan.open') }}</span>
                <span aria-hidden="true">→</span>
              </router-link>
            </div>
          </div>


          <div class="order-4 bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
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

          <SubletCard v-if="!userProfile?.sublet" class="order-4"/>

          <div class="order-10 bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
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

        <div class="contents md:flex md:flex-col md:gap-6 md:col-span-2 md:min-w-0">
          <ContactDetailsCard class="order-5"/>
          <MembershipCard class="order-6"/>
          <!-- An open sublet matters; otherwise it's a small link under Unit. -->
          <SubletCard v-if="userProfile?.sublet" class="order-7"/>
          <ConnectionsCard class="order-8"/>
          <DeleteAccountCard class="order-11"/>
        </div>

      </div>

    </div>
  </AppLayout>
</template>

<style scoped>
</style>