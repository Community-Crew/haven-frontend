<script setup lang="ts">
import {computed, onBeforeUnmount, ref} from 'vue'
import {Capacitor} from '@capacitor/core'
import {useProfileStore} from '@/stores/profile'
import {userService, type PhoneVerification} from '@/services/userService'
import {whatsAppNumber} from '@/utils/phone'

/**
 * Verifying the phone number over WhatsApp: the resident sends a code from
 * WhatsApp to Haven's number, and the backend's webhook marks the number
 * it came from as verified. This polls the profile until that happens.
 */
const profileStore = useProfileStore()
const profile = computed(() => profileStore.profile)

const pending = ref<PhoneVerification | null>(null)
const starting = ref(false)
const error = ref<string | null>(null)
let timer: ReturnType<typeof setInterval> | null = null

// Haven's number, shown so it can be done by hand when WhatsApp won't open.
const havenNumber = computed(() => pending.value ? whatsAppNumber(pending.value.whatsapp_url) : null)
const copied = ref<'code' | 'number' | null>(null)

async function copy(what: 'code' | 'number', text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = what
    setTimeout(() => (copied.value = null), 2000)
  } catch (error) {
    console.debug('Copy not completed:', error)
  }
}

const POLL_MS = 3000

function stopPolling() {
  if (timer) clearInterval(timer)
  timer = null
  document.removeEventListener('visibilitychange', checkNow)
}

async function checkNow() {
  if (document.visibilityState === 'hidden' || !pending.value) return

  if (new Date() > new Date(pending.value.expires_at)) {
    pending.value = null
    stopPolling()
    return
  }

  await profileStore.fetchProfile()
  if (profile.value?.phone_verified) {
    pending.value = null
    stopPolling()
  }
}

function openWhatsApp(url: string) {
  // In the app, leaving the web view hands the link to the system, which
  // opens WhatsApp itself (Capacitor does this for any outside URL).
  // On the web this runs after an await, which Safari treats as a popup and
  // blocks silently - hence the plain link and the by-hand steps below.
  if (Capacitor.isNativePlatform()) {
    window.location.href = url
  } else {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

async function start() {
  starting.value = true
  error.value = null
  try {
    pending.value = await userService.startPhoneVerification()
    openWhatsApp(pending.value.whatsapp_url)
    stopPolling()
    timer = setInterval(checkNow, POLL_MS)
    // Coming back from WhatsApp is the likeliest moment it's done.
    document.addEventListener('visibilitychange', checkNow)
  } catch {
    error.value = 'phone_verification.failed'
  } finally {
    starting.value = false
  }
}

onBeforeUnmount(stopPolling)
</script>

<template>
  <div v-if="profile?.phone && profile.phone_verification_available" class="space-y-2">
    <p v-if="profile.phone_verified" class="font-bold text-emerald-600 dark:text-emerald-400">
      ✓ {{ $t('phone_verification.verified') }}
    </p>
    <template v-else>
      <p class="text-haven-blue/70 dark:text-white/70">{{ $t('phone_verification.explanation') }}</p>
      <button
          v-if="!pending"
          type="button"
          :disabled="starting"
          class="px-4 py-2 rounded-xl bg-[#25D366] text-white font-black cursor-pointer disabled:opacity-50"
          @click="start"
      >
        {{ $t('phone_verification.start') }}
      </button>

      <template v-else>
        <!-- A real link: tapping it always opens WhatsApp, Safari too. -->
        <a :href="pending.whatsapp_url" target="_blank" rel="noopener noreferrer"
           class="inline-block px-4 py-2 rounded-xl bg-[#25D366] text-white font-black">
          {{ $t('phone_verification.open') }}
        </a>
        <p class="text-haven-blue/70 dark:text-white/70">{{ $t('phone_verification.waiting') }}</p>

        <div class="space-y-2 p-3 rounded-xl bg-haven-blue/5 dark:bg-white/5">
          <p class="text-haven-blue/70 dark:text-white/70">{{ $t('phone_verification.manual') }}</p>
          <div v-if="havenNumber" class="flex items-center justify-between gap-2">
            <span class="text-haven-blue/60 dark:text-white/60">{{ $t('phone_verification.to') }}</span>
            <span class="font-mono font-black text-haven-blue dark:text-haven-white select-all">{{ havenNumber }}</span>
            <button type="button" class="text-xs font-black underline cursor-pointer text-haven-blue dark:text-haven-white" @click="copy('number', havenNumber)">
              {{ $t(copied === 'number' ? 'phone_verification.copied' : 'phone_verification.copy') }}
            </button>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-haven-blue/60 dark:text-white/60">{{ $t('phone_verification.message') }}</span>
            <span class="font-mono font-black text-haven-blue dark:text-haven-white select-all">{{ pending.code }}</span>
            <button type="button" class="text-xs font-black underline cursor-pointer text-haven-blue dark:text-haven-white" @click="copy('code', pending.code)">
              {{ $t(copied === 'code' ? 'phone_verification.copied' : 'phone_verification.copy') }}
            </button>
          </div>
        </div>
      </template>
      <p v-if="error" class="font-bold text-haven-red">{{ $t(error) }}</p>
    </template>
  </div>
</template>
