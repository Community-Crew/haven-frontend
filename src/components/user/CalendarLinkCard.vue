<script setup lang="ts">
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {type CalendarLink, userService} from '@/services/userService'

// The Haven agenda in your own calendar app, through a personal link that
// also marks your sign-ups. Only fetched on request: the first request
// makes the link's secret.

const {t} = useI18n()

const link = ref<CalendarLink | null>(null)
const busy = ref(false)
const failed = ref(false)
const copied = ref(false)

const googleUrl = computed(() => link.value
  ? `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(link.value.webcal_url)}`
  : '')

async function load(reset = false) {
  busy.value = true
  failed.value = false
  try {
    link.value = reset ? await userService.resetCalendarLink() : await userService.getCalendarLink()
  } catch (error) {
    console.error('Could not load the calendar link:', error)
    failed.value = true
  } finally {
    busy.value = false
  }
}

async function copy() {
  if (!link.value) return
  try {
    await navigator.clipboard.writeText(link.value.url)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch (error) {
    console.debug('Copy not completed:', error)
  }
}

async function reset() {
  if (!confirm(t('profile.calendar.reset_confirm'))) return
  await load(true)
}

const primary = 'flex-1 min-h-11 px-4 inline-flex items-center justify-center rounded-xl bg-haven-blue text-white text-xs font-black dark:bg-haven-yellow dark:text-haven-blue cursor-pointer disabled:opacity-40'
const secondary = 'flex-1 min-h-11 px-4 inline-flex items-center justify-center rounded-xl border border-haven-blue/15 dark:border-white/15 text-xs font-black text-haven-blue dark:text-haven-white hover:bg-haven-blue/5 dark:hover:bg-white/10 cursor-pointer disabled:opacity-40'
</script>

<template>
  <div class="bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-white/60 dark:bg-white/5">
      <h3 class="font-black text-sm text-haven-blue dark:text-haven-white tracking-wide uppercase">
        {{ $t('profile.calendar.title') }}
      </h3>
    </div>

    <div class="px-6 py-4 space-y-4 text-xs md:text-sm">
      <p class="text-haven-blue/70 dark:text-white/70 font-medium">{{ $t('profile.calendar.description') }}</p>

      <button v-if="!link" type="button" @click="load()" :disabled="busy" :class="primary" class="w-full">
        {{ $t('profile.calendar.show') }}
      </button>

      <template v-else>
        <div class="flex flex-col sm:flex-row gap-2">
          <a :href="link.webcal_url" :class="primary">{{ $t('profile.calendar.subscribe') }}</a>
          <a :href="googleUrl" target="_blank" rel="noopener" :class="secondary">{{ $t('profile.calendar.google') }}</a>
        </div>

        <div class="flex items-center gap-2">
          <input
              :value="link.url"
              readonly
              :aria-label="$t('profile.calendar.title')"
              class="min-w-0 flex-1 min-h-11 px-3 rounded-xl bg-haven-blue/5 dark:bg-white/10 text-haven-blue dark:text-haven-white font-mono text-[11px] truncate"
              @focus="($event.target as HTMLInputElement).select()"
          />
          <button type="button" @click="copy" :class="secondary" class="flex-none">
            {{ copied ? $t('profile.calendar.copied') : $t('profile.calendar.copy') }}
          </button>
        </div>

        <p class="text-haven-blue/60 dark:text-white/50 font-medium">{{ $t('profile.calendar.private') }}</p>

        <button type="button" @click="reset" :disabled="busy" class="text-xs font-black text-haven-red underline cursor-pointer disabled:opacity-40">
          {{ $t('profile.calendar.reset') }}
        </button>
      </template>

      <p v-if="failed" class="font-bold text-haven-red" role="alert">{{ $t('profile.calendar.failed') }}</p>
    </div>
  </div>
</template>
