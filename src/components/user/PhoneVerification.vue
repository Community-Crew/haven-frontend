<script setup lang="ts">
import {computed, onBeforeUnmount, ref} from 'vue'
import {Capacitor} from '@capacitor/core'
import {useProfileStore} from '@/stores/profile'
import {userService, type PhoneVerification} from '@/services/userService'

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
          type="button"
          :disabled="starting"
          class="px-4 py-2 rounded-xl bg-[#25D366] text-white font-black cursor-pointer disabled:opacity-50"
          @click="start"
      >
        {{ $t(pending ? 'phone_verification.open_again' : 'phone_verification.start') }}
      </button>
      <p v-if="pending" class="text-haven-blue/70 dark:text-white/70">
        {{ $t('phone_verification.waiting', {code: pending.code}) }}
      </p>
      <p v-if="error" class="font-bold text-haven-red">{{ $t(error) }}</p>
    </template>
  </div>
</template>
