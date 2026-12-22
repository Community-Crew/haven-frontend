<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {Capacitor} from '@capacitor/core'
import {Browser} from '@capacitor/browser'
import {useProfileStore} from '@/stores/profile'
import {userService} from '@/services/userService'
import {DISCORD_RETURN_EVENT, isDiscordOutcome, type DiscordOutcome} from '@/utils/discord'

/**
 * Linking Discord: Discord asks the user to agree, the backend's callback
 * adds them to Haven's server with the Bewoner/Lid role and sends them back
 * - to /dashboard/profile?discord=<outcome> on the web, or into the app via
 * havenportal://discord (DISCORD_RETURN_EVENT).
 */
const {t} = useI18n()
const route = useRoute()
const router = useRouter()
const profileStore = useProfileStore()
const discord = computed(() => profileStore.profile?.discord)

const busy = ref(false)
const outcome = ref<DiscordOutcome | null>(null)
const failed = ref(false)

async function showOutcome(value: unknown) {
  if (!isDiscordOutcome(value)) return
  outcome.value = value
  await profileStore.fetchProfile()
}

function onAppReturn(event: Event) {
  busy.value = false
  showOutcome((event as CustomEvent).detail)
}

onMounted(() => {
  window.addEventListener(DISCORD_RETURN_EVENT, onAppReturn)

  // Back from Discord on the web: show the outcome once, then drop it from
  // the URL so a reload doesn't repeat it.
  const fromQuery = route.query.discord
  if (fromQuery !== undefined) {
    showOutcome(fromQuery)
    const query = {...route.query}
    delete query.discord
    router.replace({query})
  }
})

onBeforeUnmount(() => window.removeEventListener(DISCORD_RETURN_EVENT, onAppReturn))

async function link() {
  busy.value = true
  failed.value = false
  outcome.value = null
  try {
    const native = Capacitor.isNativePlatform()
    const url = await userService.startDiscordLink(native)
    if (native) {
      // Closed without finishing: let them try again.
      const finished = await Browser.addListener('browserFinished', () => {
        busy.value = false
        finished.remove()
      })
      await Browser.open({url})
    } else {
      // Same tab: the callback brings them back to this page.
      window.location.href = url
    }
  } catch (error) {
    console.error('Could not start linking Discord:', error)
    failed.value = true
    busy.value = false
  }
}

async function unlink() {
  if (!confirm(t('profile.discord.unlink_confirm'))) return
  busy.value = true
  failed.value = false
  outcome.value = null
  try {
    await userService.unlinkDiscord()
    await profileStore.fetchProfile()
  } catch (error) {
    console.error('Could not unlink Discord:', error)
    failed.value = true
  } finally {
    busy.value = false
  }
}

const outcomeIsGood = computed(() => outcome.value === 'linked')
</script>

<template>
  <div v-if="discord?.available && (discord.eligible || discord.linked)"
       class="bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-white/60 dark:bg-white/5">
      <h3 class="font-black text-sm text-haven-blue dark:text-haven-white tracking-wide uppercase">
        {{ $t('profile.discord.title') }}
      </h3>
    </div>

    <div class="px-6 py-4 space-y-4 text-xs md:text-sm">
      <p v-if="outcome" class="font-bold" role="status"
         :class="outcomeIsGood ? 'text-emerald-600 dark:text-emerald-400' : 'text-haven-red'">
        {{ $t(`profile.discord.outcome.${outcome}`) }}
      </p>

      <template v-if="discord.linked">
        <p class="font-bold text-emerald-600 dark:text-emerald-400">
          ✓ {{ discord.username ? $t('profile.discord.linked', {username: discord.username}) : $t('profile.discord.linked_no_name') }}
        </p>
        <button type="button" :disabled="busy" @click="unlink"
                class="text-xs font-black text-haven-red underline cursor-pointer disabled:opacity-40">
          {{ $t('profile.discord.unlink') }}
        </button>
      </template>

      <template v-else>
        <p class="text-haven-blue/70 dark:text-white/70 font-medium">{{ $t('profile.discord.description') }}</p>
        <button type="button" :disabled="busy" @click="link"
                class="w-full sm:w-auto min-h-11 px-5 rounded-xl bg-[#5865F2] text-white font-black cursor-pointer disabled:opacity-50">
          {{ busy ? $t('profile.discord.busy') : $t('profile.discord.link') }}
        </button>
      </template>

      <p v-if="failed" class="font-bold text-haven-red" role="alert">{{ $t('profile.discord.outcome.failed') }}</p>
    </div>
  </div>
</template>
