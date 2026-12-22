<script setup lang="ts">
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {useProfileStore} from '@/stores/profile'

// Subletting (allowed by Vestide). The resident creates a sublet here -
// that's their OK - and gives the one-time code to the subletter, who
// activates their account with it. While it runs the resident's own access
// is paused; it ends by itself after the last day, or earlier from here.

const {t, locale} = useI18n()
const profileStore = useProfileStore()
const profile = computed(() => profileStore.profile)
const sublet = computed(() => profile.value?.sublet ?? null)

// Only a current resident can sublet; a subletter only sees their sublet.
const canSublet = computed(() => !!profile.value?.is_activated && !!profile.value?.unit && !profile.value?.is_former_resident)
const isVisible = computed(() => !!sublet.value || canSublet.value)

const today = new Date().toISOString().slice(0, 10)
const startsOn = ref(today)
const endsOn = ref('')
const minEnd = computed(() => {
  const start = new Date(startsOn.value || today)
  start.setDate(start.getDate() + 1)
  return start.toISOString().slice(0, 10)
})

const isSaving = ref(false)
const confirmingEnd = ref(false)
// Rarely needed, so the form stays folded away until asked for.
const showForm = ref(false)
const error = ref<string | null>(null)
const copied = ref(false)

const formatDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString(locale.value, {year: 'numeric', month: 'long', day: 'numeric'})

const hasStarted = computed(() => !!sublet.value && sublet.value.starts_on <= today)

const statusText = computed(() => {
  const s = sublet.value
  if (!s) return ''
  const dates = {from: formatDate(s.starts_on), until: formatDate(s.ends_on), name: s.subletter_name ?? ''}

  if (s.role === 'subletter') {
    return t(hasStarted.value ? 'profile.sublet.subletter_running' : 'profile.sublet.subletter_upcoming', dates)
  }
  if (!s.claimed) return t('profile.sublet.waiting', dates)
  return t(s.running ? 'profile.sublet.running' : 'profile.sublet.claimed', dates)
})

function errorKey(e: any): string {
  const errors = e.response?.data?.errors
  if (errors?.ends_on) return 'profile.sublet.invalid_end'
  if (errors?.starts_on) return 'profile.sublet.invalid_start'
  return 'profile.sublet.failed'
}

async function create() {
  if (!startsOn.value || !endsOn.value || isSaving.value) return

  isSaving.value = true
  error.value = null
  try {
    await profileStore.createSublet(startsOn.value, endsOn.value)
  } catch (e: any) {
    console.error('Could not create sublet:', e)
    error.value = t(errorKey(e))
  } finally {
    isSaving.value = false
  }
}

async function end() {
  isSaving.value = true
  error.value = null
  try {
    await profileStore.endSublet()
    confirmingEnd.value = false
    endsOn.value = ''
  } catch (e) {
    console.error('Could not end sublet:', e)
    error.value = t('profile.sublet.failed')
  } finally {
    isSaving.value = false
  }
}

async function share() {
  const code = sublet.value?.code
  if (!code) return
  const text = t('profile.sublet.share_text', {code})

  try {
    if (navigator.share) {
      await navigator.share({text})
      return
    }
    await navigator.clipboard.writeText(code)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch (e) {
    // Cancelling the share sheet also rejects; nothing to report then.
    console.debug('Share/copy not completed:', e)
  }
}

const inputClass = 'w-full px-3 py-2 rounded-lg border border-haven-blue/20 dark:border-white/20 bg-white dark:bg-slate-900 text-base md:text-sm text-haven-blue dark:text-haven-white'
const labelClass = 'block font-semibold text-haven-blue/70 dark:text-white/70'
const primaryButton = 'w-full sm:w-auto px-5 py-3 rounded-xl bg-haven-blue text-white dark:bg-haven-yellow dark:text-haven-blue font-black cursor-pointer disabled:opacity-50'
const dangerButton = 'w-full sm:w-auto px-5 py-3 rounded-xl border border-red-200 text-red-700 dark:border-haven-red/40 dark:text-haven-pink font-black cursor-pointer disabled:opacity-50'
const secondaryButton = 'w-full sm:w-auto px-5 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-haven-blue dark:text-haven-white font-black cursor-pointer disabled:opacity-50'
</script>

<template>
  <!-- No sublet: just a small link, the card only once asked for. -->
  <button v-if="isVisible && !sublet && !showForm" type="button" @click="showForm = true"
          class="-mt-3 w-full text-left px-1 text-xs font-bold text-haven-blue/60 dark:text-white/60 underline underline-offset-2 hover:text-haven-blue dark:hover:text-white cursor-pointer">
    {{ $t('profile.sublet.open_form') }}
  </button>

  <div v-else-if="isVisible"
       class="bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-white/60 dark:bg-white/5">
      <h3 class="font-black text-sm text-haven-blue dark:text-haven-white tracking-wide uppercase">
        {{ $t('profile.sublet.title') }}
      </h3>
    </div>

    <div class="px-6 py-4 space-y-4 text-xs md:text-sm">
      <!-- An open sublet: status, the code while unused, and ending it. -->
      <template v-if="sublet">
        <p class="font-semibold text-haven-blue dark:text-haven-white" role="status">{{ statusText }}</p>

        <div v-if="sublet.code" class="space-y-2">
          <p class="text-haven-blue/70 dark:text-white/70 font-medium">{{ $t('profile.sublet.code_explainer') }}</p>
          <div class="flex flex-col sm:flex-row sm:items-center gap-3">
            <span
                class="select-all text-center font-mono text-2xl font-black tracking-widest text-haven-blue dark:text-haven-white bg-haven-blue/5 dark:bg-white/10 border-2 border-haven-blue dark:border-white/20 rounded-xl px-4 py-2">
              {{ sublet.code }}
            </span>
            <button type="button" @click="share" :class="secondaryButton">
              {{ copied ? $t('profile.sublet.copied') : $t('profile.sublet.share') }}
            </button>
          </div>
        </div>

        <template v-if="sublet.role === 'resident'">
          <p v-if="error" class="font-bold text-haven-red" role="alert">{{ error }}</p>

          <button v-if="!confirmingEnd" type="button" @click="confirmingEnd = true" :class="dangerButton">
            {{ $t(sublet.claimed ? 'profile.sublet.end' : 'profile.sublet.cancel_code') }}
          </button>

          <div v-else class="space-y-3">
            <p class="font-semibold text-haven-blue dark:text-haven-white">
              {{ $t(sublet.claimed ? 'profile.sublet.end_confirm' : 'profile.sublet.cancel_confirm', {name: sublet.subletter_name ?? ''}) }}
            </p>
            <div class="flex flex-col sm:flex-row gap-2">
              <button type="button" @click="end" :disabled="isSaving" class="w-full sm:w-auto px-5 py-3 rounded-xl bg-red-700 text-white font-black cursor-pointer disabled:opacity-50">
                {{ $t(sublet.claimed ? 'profile.sublet.end_now' : 'profile.sublet.cancel_code') }}
              </button>
              <button type="button" @click="confirmingEnd = false" :disabled="isSaving" :class="secondaryButton">
                {{ $t('profile.sublet.keep') }}
              </button>
            </div>
          </div>
        </template>
      </template>

      <!-- Create one. -->
      <form v-else class="space-y-4" @submit.prevent="create">
        <p class="font-medium text-haven-blue/80 dark:text-white/80">{{ $t('profile.sublet.intro') }}</p>

        <!-- One column: in the left, narrow column on desktop too. -->
        <div class="grid grid-cols-1 gap-3">
          <div class="space-y-1">
            <label for="sublet-starts-on" :class="labelClass">{{ $t('profile.sublet.starts_on') }}</label>
            <input id="sublet-starts-on" v-model="startsOn" type="date" required :min="today" :class="inputClass"/>
          </div>
          <div class="space-y-1">
            <label for="sublet-ends-on" :class="labelClass">{{ $t('profile.sublet.ends_on') }}</label>
            <input id="sublet-ends-on" v-model="endsOn" type="date" required :min="minEnd" :class="inputClass"/>
          </div>
        </div>

        <p class="text-haven-blue/60 dark:text-white/60 font-medium">{{ $t('profile.sublet.pause_notice') }}</p>

        <p v-if="error" class="font-bold text-haven-red" role="alert">{{ error }}</p>

        <div class="flex flex-col sm:flex-row gap-2">
          <button type="submit" :disabled="isSaving || !endsOn" :class="primaryButton">
            {{ $t('profile.sublet.create') }}
          </button>
          <button type="button" @click="showForm = false" :disabled="isSaving" :class="secondaryButton">
            {{ $t('profile.sublet.close_form') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
