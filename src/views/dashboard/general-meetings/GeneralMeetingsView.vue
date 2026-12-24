<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import AppLayout from '@/layouts/AppLayout.vue'
import PageTitle from '@/components/utils/PageTitle.vue'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import {generalMeetingService} from '@/services/generalMeetingService.ts'
import type {GeneralMeetingSummary} from '@/types/generalMeeting.ts'
import {formatMeetingDate, isLive} from '@/utils/generalMeetings.ts'

const {locale} = useI18n()

const meetings = ref<GeneralMeetingSummary[]>([])
const isLoading = ref(true)
const loadFailed = ref(false)

onMounted(async () => {
  try {
    meetings.value = await generalMeetingService.list()
  } catch {
    loadFailed.value = true
  } finally {
    isLoading.value = false
  }
})

// The API sends newest first; coming meetings read better soonest first.
const upcoming = computed(() => meetings.value
    .filter(meeting => new Date(meeting.starts_at) > new Date() || isLive(meeting.starts_at))
    .reverse())
const past = computed(() => meetings.value.filter(meeting => !upcoming.value.includes(meeting)))
</script>

<template>
  <AppLayout>
    <div class="max-w-4xl mx-auto space-y-6">
      <PageTitle :title="$t('general_meetings.title')" :sub-title="$t('general_meetings.subtitle')"/>

      <LoadingPlaceholder :is-loading="isLoading"/>

      <p v-if="loadFailed" class="text-sm text-haven-red text-center py-8">{{ $t('general_meetings.load_failed') }}</p>

      <template v-if="!isLoading && !loadFailed">
        <p v-if="!meetings.length" class="text-sm text-haven-blue/60 dark:text-white/60 text-center py-8">
          {{ $t('general_meetings.empty') }}
        </p>

        <section v-for="group in [{key: 'upcoming', items: upcoming}, {key: 'past', items: past}]" v-show="group.items.length" :key="group.key" class="space-y-3">
          <h3 class="text-xs font-black uppercase tracking-wider text-haven-blue/60 dark:text-white/60">
            {{ $t(`general_meetings.${group.key}`) }}
          </h3>

          <router-link
              v-for="meeting in group.items"
              :key="meeting.id"
              :to="{name: 'general-meetings.show', params: {id: meeting.id}}"
              class="block bg-white/60 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm px-5 py-4 active:scale-[0.99] transition-all"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-black text-haven-blue dark:text-haven-white">{{ meeting.title }}</p>
                <p class="text-xs text-haven-blue/70 dark:text-white/70 first-letter:uppercase">
                  {{ formatMeetingDate(meeting.starts_at, locale) }}<template v-if="meeting.location"> · {{ meeting.location }}</template>
                </p>
              </div>
              <span v-if="isLive(meeting.starts_at)" class="shrink-0 px-2 py-1 rounded-full bg-haven-red text-white text-[10px] font-black uppercase tracking-wider">
                {{ $t('general_meetings.live') }}
              </span>
            </div>
            <div class="flex flex-wrap gap-2 mt-3 text-[11px] font-bold">
              <span v-if="meeting.has_agenda" class="px-2 py-0.5 rounded-full bg-haven-blue/10 dark:bg-white/10 text-haven-blue dark:text-white/80">{{ $t('general_meetings.has_agenda') }}</span>
              <span v-if="meeting.has_minutes" class="px-2 py-0.5 rounded-full bg-haven-blue/10 dark:bg-white/10 text-haven-blue dark:text-white/80">{{ $t('general_meetings.has_minutes') }}</span>
              <span v-if="meeting.attended" class="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200">{{ $t('general_meetings.attended') }}</span>
            </div>
          </router-link>
        </section>
      </template>
    </div>
  </AppLayout>
</template>
