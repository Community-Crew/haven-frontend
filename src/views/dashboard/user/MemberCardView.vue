<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import {useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import QRCode from 'qrcode'
import AppLayout from '@/layouts/AppLayout.vue'
import {memberCardService, type MemberCard} from '@/services/memberCardService'
import {totp} from '@/utils/totp'
import {openLink} from '@/utils/openLink'
import {useProfileStore} from '@/stores/profile'

const router = useRouter()
const {t} = useI18n()
const canScan = computed(() => !!useProfileStore().profile?.can_check_member_cards)

const card = ref<MemberCard | null>(null)
const isLoaded = ref(false)
const error = ref<string | null>(null)
const qr = ref<string | null>(null)
const now = ref(Date.now())
const isBusy = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const secondsLeft = computed(() => {
  if (!card.value) return 0
  const period = card.value.code.period
  return period - Math.floor(now.value / 1000) % period
})

const memberSince = computed(() => card.value?.member_since
    ? new Date(card.value.member_since).toLocaleDateString(undefined, {year: 'numeric', month: 'long'})
    : null)

const isMember = computed(() => card.value?.kind === 'member')

const clock = computed(() => new Date(now.value).toLocaleTimeString(undefined, {hour: '2-digit', minute: '2-digit', second: '2-digit'}))

// Recomputed every step: a screenshot is useless within a minute or two.
let renderedStep = -1
async function refreshCode() {
  if (!card.value) return
  const {secret, period, digits, pattern} = card.value.code
  const seconds = Math.floor(now.value / 1000)
  const step = Math.floor(seconds / period)
  if (step === renderedStep) return
  renderedStep = step

  const code = await totp(secret, seconds, period, digits)
  qr.value = await QRCode.toDataURL(pattern.replace('{totp}', code), {margin: 1, width: 320, errorCorrectionLevel: 'M'})
}

watch(card, () => {
  renderedStep = -1
  refreshCode()
})

onMounted(async () => {
  // Show the pass kept on the phone straight away, then refresh it: at a
  // door, waiting for the network is what makes it slow.
  const stored = await memberCardService.stored()
  // A card stored by an app version from before the pass has no kind: it
  // would show as BEWONER until refreshed, so wait for the fresh one.
  if (stored?.kind) {
    card.value = stored
    isLoaded.value = true
  }

  try {
    const fresh = await memberCardService.get()
    if (JSON.stringify(fresh) !== JSON.stringify(card.value)) card.value = fresh
  } catch (e) {
    console.error('Could not load member card:', e)
    error.value = 'member_card.load_failed'
  } finally {
    isLoaded.value = true
  }

  timer = setInterval(() => {
    now.value = Date.now()
    refreshCode()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

async function addToGoogleWallet() {
  isBusy.value = true
  error.value = null
  try {
    await openLink(await memberCardService.googleWalletUrl(), router)
  } catch (e) {
    console.error('Could not create the Google Wallet pass:', e)
    error.value = 'member_card.wallet_failed'
  } finally {
    isBusy.value = false
  }
}

async function reset() {
  if (!confirm(t('member_card.reset_confirm'))) return
  isBusy.value = true
  error.value = null
  try {
    card.value = await memberCardService.reset()
  } catch (e) {
    console.error('Could not reset the member card:', e)
    error.value = 'member_card.reset_failed'
  } finally {
    isBusy.value = false
  }
}
</script>

<template>
  <AppLayout>
    <div class="max-w-md mx-auto space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-haven-blue dark:text-haven-white md:text-3xl">
            {{ $t('member_card.title') }}
          </h2>
          <p class="text-xs md:text-sm text-haven-blue/70 dark:text-haven-white/70 font-medium">
            {{ $t('member_card.subtitle') }}
          </p>
        </div>
        <router-link v-if="canScan" :to="{name: 'user.member-card.scan'}"
                     class="shrink-0 px-3 py-2 rounded-xl bg-haven-yellow text-haven-blue text-xs font-black">
          {{ $t('member_card.scan.open') }}
        </router-link>
      </div>

      <p v-if="!isLoaded" class="text-sm text-haven-blue/70 dark:text-white/70">{{ $t('member_card.loading') }}</p>

      <div v-else-if="!card"
           class="bg-white/40 dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-white/10 text-sm font-medium text-haven-blue/80 dark:text-white/80">
        {{ $t(error ?? 'member_card.no_card') }}
        <router-link :to="{name: 'user.profile'}" class="block mt-3 font-black text-haven-blue dark:text-haven-white underline">
          {{ $t('member_card.to_profile') }}
        </router-link>
      </div>

      <template v-else>
        <!-- Members and residents look nothing alike, so the door can tell
             from a distance: blue with LID, or yellow with BEWONER. -->
        <div class="relative overflow-hidden rounded-3xl shadow-xl p-6 member-card"
             :class="isMember ? 'bg-haven-blue text-haven-white member-card--member' : 'bg-haven-yellow text-haven-blue member-card--resident'">
          <!-- Moving sheen: a live card moves, a screenshot doesn't. It sweeps back
               and forth, so there's no jump when the loop restarts. -->
          <div class="member-card__sheen" aria-hidden="true"></div>

          <div class="relative flex items-start justify-between gap-4">
            <p class="text-xs font-black uppercase tracking-widest" :class="isMember ? 'text-haven-yellow' : 'text-haven-blue/80'">Haven Community</p>
            <p v-if="isMember && card.member_number" class="font-mono text-sm font-black">#{{ card.member_number }}</p>
          </div>

          <!-- Scales with the screen, so BEWONER fits a narrow phone too. -->
          <p class="relative mt-3 text-[min(3.75rem,13vw)] font-black leading-none tracking-wider"
             :class="isMember ? 'text-haven-yellow' : 'text-haven-blue'">
            {{ isMember ? $t('member_card.kind.member') : $t('member_card.kind.resident') }}
          </p>
          <!-- A member who moved out: at a residents-only door that matters. -->
          <p v-if="isMember && !card.is_resident"
             class="relative mt-3 inline-block px-3 py-1 rounded-xl border-2 border-haven-yellow text-haven-yellow text-[min(1.5rem,6.5vw)] font-black uppercase leading-tight">
            {{ $t('member_card.not_resident') }}
          </p>

          <h3 class="relative mt-4 text-2xl font-black leading-tight [overflow-wrap:anywhere]">{{ card.name }}</h3>
          <p class="relative text-sm font-semibold" :class="isMember ? 'text-haven-white/80' : 'text-haven-blue/80'">
            <template v-if="isMember">
              {{ card.member_type }}<span v-if="memberSince"> · {{ $t('member_card.since', {date: memberSince}) }}</span>
              <span v-if="card.is_resident"> · {{ $t('member_card.also_resident') }}</span>
            </template>
            <template v-else>{{ $t('member_card.resident_line') }}</template>
          </p>

          <div class="relative mt-6 rounded-2xl bg-white p-3 mx-auto w-full max-w-[16rem]">
            <img v-if="qr" :src="qr" :alt="$t('member_card.qr_alt')" class="w-full h-auto block" draggable="false"/>
          </div>

          <div class="relative mt-4 flex items-center justify-between text-xs font-semibold" :class="isMember ? 'text-haven-white/80' : 'text-haven-blue/80'">
            <span class="font-mono">{{ clock }}</span>
            <span>{{ $t('member_card.refreshes', {seconds: secondsLeft}) }}</span>
          </div>
          <div class="relative mt-2 h-1 rounded-full overflow-hidden" :class="isMember ? 'bg-white/15' : 'bg-haven-blue/15'">
            <div class="h-full transition-[width] duration-1000 ease-linear" :class="isMember ? 'bg-haven-yellow' : 'bg-haven-blue'"
                 :style="{width: `${(secondsLeft / card.code.period) * 100}%`}"></div>
          </div>
        </div>

        <p class="text-xs text-haven-blue/70 dark:text-white/70 font-medium">
          <template v-if="isMember">{{ card.has_voting_rights ? $t('member_card.voting') : $t('member_card.no_voting') }}</template>
          <template v-else>{{ $t('member_card.resident_explainer') }}</template>
        </p>

        <p v-if="error" class="text-xs font-bold text-haven-red">{{ $t(error) }}</p>

        <div class="flex flex-wrap gap-3">
          <button v-if="card.wallets?.google" type="button" :disabled="isBusy" @click="addToGoogleWallet"
                  class="px-4 py-2 rounded-xl bg-black text-white text-sm font-black disabled:opacity-50 cursor-pointer">
            {{ $t('member_card.add_google_wallet') }}
          </button>
          <button type="button" :disabled="isBusy" @click="reset"
                  class="px-4 py-2 rounded-xl border border-haven-blue/20 dark:border-white/20 text-sm font-black text-haven-blue dark:text-haven-white disabled:opacity-50 cursor-pointer">
            {{ $t('member_card.reset') }}
          </button>
        </div>
      </template>
    </div>
  </AppLayout>
</template>

<style scoped>
.member-card__sheen {
  position: absolute;
  inset: -50%;
  background: linear-gradient(115deg, transparent 40%, rgba(255, 191, 56, 0.18) 50%, transparent 60%);
  animation: sheen 4s ease-in-out infinite alternate;
}

.member-card--resident .member-card__sheen {
  background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, 0.35) 50%, transparent 60%);
  animation: sheen 4s ease-in-out infinite alternate;
}

@keyframes sheen {
  from { transform: translateX(-30%); }
  to { transform: translateX(30%); }
}

@media (prefers-reduced-motion: reduce) {
  .member-card__sheen { animation: none; }
}
</style>
