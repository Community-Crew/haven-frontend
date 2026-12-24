<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {useRoute, useRouter} from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import {apiMessage, generalMeetingService} from '@/services/generalMeetingService.ts'
import type {AgendaItemResult, BallotSlot, GeneralMeeting, OpenBallot} from '@/types/generalMeeting.ts'
import {formatMeetingDate, isLive} from '@/utils/generalMeetings.ts'
import {openLink} from '@/utils/openLink.ts'

const {t, locale} = useI18n()
const route = useRoute()
const router = useRouter()

const meeting = ref<GeneralMeeting | null>(null)
const isLoading = ref(true)
const loadFailed = ref(false)
const isBusy = ref(false)
const error = ref<string | null>(null)

// What someone tapped but hasn't confirmed yet, per "<ballot>:<slot>".
// Kept outside the meeting, so a refresh while choosing doesn't lose it.
const picked = ref<Record<string, string>>({})

let poll: ReturnType<typeof setInterval> | null = null

async function load() {
  try {
    meeting.value = await generalMeetingService.get(route.params.id as string)
    loadFailed.value = false
  } catch {
    // A failed refresh keeps what's on screen; only the first load shows it.
    if (!meeting.value) loadFailed.value = true
  } finally {
    isLoading.value = false
  }
}

const live = computed(() => !!meeting.value && isLive(meeting.value.starts_at))
const electronic = computed(() => meeting.value?.electronic_voting ?? null)

onMounted(async () => {
  await load()
  // During the meeting, votes open and close: keep up without a pull.
  poll = setInterval(() => {
    if (live.value && document.visibilityState === 'visible') load()
  }, 5000)
})

onBeforeUnmount(() => {
  if (poll) clearInterval(poll)
})

async function attempt(action: () => Promise<unknown>) {
  error.value = null
  isBusy.value = true
  try {
    await action()
    await load()
  } catch (err) {
    error.value = apiMessage(err) ?? t('general_meetings.action_failed')
  } finally {
    isBusy.value = false
  }
}

const joinOnline = () => attempt(() => generalMeetingService.joinOnline(meeting.value!.id))
const leaveOnline = () => attempt(() => generalMeetingService.leaveOnline(meeting.value!.id))

const slotKey = (ballot: OpenBallot, slot: BallotSlot) => `${ballot.id}:${slot.key}`

function castVote(ballot: OpenBallot, slot: BallotSlot) {
  const choice = picked.value[slotKey(ballot, slot)]
  if (!choice) return

  return attempt(async () => {
    await generalMeetingService.vote(ballot.id, slot.key, choice)
    delete picked.value[slotKey(ballot, slot)]
  })
}

// Yes / no / blank in the user's language; candidates by their name.
const optionLabel = (option: { value: string; label: string }) =>
    ['for', 'against', 'blank'].includes(option.value) ? t(`general_meetings.choices.${option.value}`) : option.label

const resultLine = (result: AgendaItemResult) => {
  if (result.acclamation) return t('general_meetings.result.acclamation')
  if (result.for !== null) {
    return t('general_meetings.result.numbers', {for: result.for, against: result.against, blank: result.blank})
  }
  return `${result.candidates.map(candidate => `${candidate.name} ${candidate.votes}`).join(', ')} · ${t('general_meetings.result.blank', {blank: result.blank})}`
}

const outcomeClass = (outcome: string) => ({
  adopted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  elected: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
  no_quorum: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
}[outcome] ?? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200')

const open = (url: string) => openLink(url, router)

const card = 'bg-white/60 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5 space-y-3'
const heading = 'text-xs font-black uppercase tracking-wider text-haven-blue/60 dark:text-white/60'
const primaryButton = 'px-4 py-2 rounded-xl bg-haven-blue text-white dark:bg-haven-yellow dark:text-haven-blue text-xs font-black uppercase tracking-wider cursor-pointer active:scale-95 transition-all disabled:opacity-50'
const secondaryButton = 'px-4 py-2 rounded-xl bg-haven-blue/10 dark:bg-white/10 text-haven-blue dark:text-white text-xs font-black uppercase tracking-wider cursor-pointer active:scale-95 transition-all disabled:opacity-50'
</script>

<template>
  <AppLayout>
    <div class="max-w-4xl mx-auto space-y-5">
      <button
          class="text-xs font-black uppercase text-haven-blue/70 hover:text-haven-blue dark:text-haven-white/70 dark:hover:text-haven-white transition-colors cursor-pointer"
          @click="router.push({name: 'general-meetings.index'})"
      >
        {{ $t('general.back') }}
      </button>

      <LoadingPlaceholder :is-loading="isLoading"/>

      <p v-if="loadFailed" class="text-sm text-haven-red text-center py-8">{{ $t('general_meetings.load_failed') }}</p>

      <template v-if="meeting">
        <div>
          <h2 class="text-2xl font-black text-haven-blue dark:text-haven-white md:text-3xl">{{ meeting.title }}</h2>
          <p class="text-xs md:text-sm text-haven-blue/70 dark:text-haven-white/70 font-medium first-letter:uppercase">
            {{ formatMeetingDate(meeting.starts_at, locale) }}<template v-if="meeting.location"> · {{ meeting.location }}</template>
          </p>
        </div>

        <p v-if="error" role="alert" class="rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 px-4 py-3 text-sm font-bold text-red-800 dark:text-red-200">
          {{ error }}
        </p>

        <!-- Voting in the app, art. 15.5 -->
        <section v-if="electronic" :class="card">
          <h3 :class="heading">{{ $t('general_meetings.electronic.title') }}</h3>

          <template v-if="live">
            <p v-if="electronic.attending" class="text-sm font-bold text-emerald-700 dark:text-emerald-300">
              {{ electronic.online ? $t('general_meetings.electronic.attending_online') : $t('general_meetings.electronic.attending_room') }}
            </p>
            <p v-else class="text-sm text-haven-blue/80 dark:text-white/80">
              {{ electronic.online_allowed ? $t('general_meetings.electronic.not_attending') : $t('general_meetings.electronic.not_attending_room_only') }}
            </p>

            <div class="flex flex-wrap gap-2">
              <button v-if="!electronic.attending && electronic.join_online" :class="primaryButton" :disabled="isBusy" @click="joinOnline">
                {{ $t('general_meetings.electronic.join_online') }}
              </button>
              <button v-if="electronic.stream_url && (electronic.online || !electronic.attending)" :class="secondaryButton" @click="open(electronic.stream_url)">
                {{ $t('general_meetings.electronic.open_stream') }}
              </button>
              <button v-if="electronic.online" :class="secondaryButton" :disabled="isBusy" @click="leaveOnline">
                {{ $t('general_meetings.electronic.leave_online') }}
              </button>
            </div>
          </template>
          <p v-else class="text-sm text-haven-blue/80 dark:text-white/80">
            {{ electronic.online_allowed ? $t('general_meetings.electronic.later') : $t('general_meetings.electronic.later_room_only') }}
          </p>

          <details class="text-sm text-haven-blue/80 dark:text-white/80">
            <summary class="cursor-pointer font-bold">{{ $t('general_meetings.electronic.conditions') }}</summary>
            <p class="mt-2 whitespace-pre-line">{{ electronic.conditions }}</p>
          </details>
        </section>

        <!-- Votes open right now -->
        <section
            v-for="ballot in meeting.open_ballots"
            :key="ballot.id"
            class="rounded-2xl border-2 border-haven-blue dark:border-haven-yellow bg-white dark:bg-slate-800 p-5 space-y-4 shadow-[4px_4px_0px_0px_#091d4b] dark:shadow-none"
        >
          <div>
            <p class="text-[10px] font-black uppercase tracking-wider text-haven-red">{{ $t('general_meetings.vote.open') }}</p>
            <h3 class="text-lg font-black text-haven-blue dark:text-haven-white">{{ ballot.title }}</h3>
            <p v-if="ballot.round > 1" class="text-xs text-haven-blue/70 dark:text-white/70">{{ $t('general_meetings.vote.round', {round: ballot.round}) }}</p>
            <p class="text-xs text-haven-blue/70 dark:text-white/70 mt-1">
              {{ ballot.secret ? $t('general_meetings.vote.secret') : $t('general_meetings.vote.not_secret') }}
            </p>
          </div>

          <div v-for="slot in ballot.slots" :key="slot.key" class="space-y-2">
            <p class="text-xs font-black uppercase tracking-wider text-haven-blue/60 dark:text-white/60">
              {{ slot.on_behalf_of ? $t('general_meetings.vote.for_proxy', {name: slot.on_behalf_of}) : $t('general_meetings.vote.own') }}
            </p>

            <p v-if="slot.voted" class="text-sm font-bold text-emerald-700 dark:text-emerald-300">✓ {{ $t('general_meetings.vote.done') }}</p>

            <template v-else>
              <div class="grid gap-2" :class="ballot.options.length > 3 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-3'">
                <button
                    v-for="option in ballot.options"
                    :key="option.value"
                    type="button"
                    class="px-3 py-3 rounded-xl border-2 text-sm font-black cursor-pointer transition-all"
                    :class="picked[slotKey(ballot, slot)] === option.value
                      ? 'border-haven-blue bg-haven-blue text-white dark:border-haven-yellow dark:bg-haven-yellow dark:text-haven-blue'
                      : 'border-haven-blue/20 dark:border-white/20 text-haven-blue dark:text-white'"
                    :aria-pressed="picked[slotKey(ballot, slot)] === option.value"
                    @click="picked[slotKey(ballot, slot)] = option.value"
                >
                  {{ optionLabel(option) }}
                </button>
              </div>
              <button
                  v-if="picked[slotKey(ballot, slot)]"
                  :class="primaryButton"
                  class="w-full py-3"
                  :disabled="isBusy"
                  @click="castVote(ballot, slot)"
              >
                {{ $t('general_meetings.vote.confirm', {choice: optionLabel(ballot.options.find(option => option.value === picked[slotKey(ballot, slot)])!)}) }}
              </button>
              <p v-if="picked[slotKey(ballot, slot)]" class="text-[11px] text-center text-haven-blue/60 dark:text-white/60">{{ $t('general_meetings.vote.final') }}</p>
            </template>
          </div>
        </section>

        <!-- Voting in advance by mail, art. 15.6 -->
        <section v-if="meeting.advance_voting && new Date(meeting.advance_voting.until) > new Date()" :class="card">
          <h3 :class="heading">{{ $t('general_meetings.advance.title') }}</h3>
          <p class="text-sm text-haven-blue/80 dark:text-white/80">
            {{ $t('general_meetings.advance.text', {
              from: new Date(meeting.advance_voting.from).toLocaleDateString(locale, {day: 'numeric', month: 'long'}),
            }) }}
          </p>
          <button :class="secondaryButton" @click="open(`mailto:${meeting.advance_voting.email}?subject=${encodeURIComponent(meeting.title)}`)">
            {{ meeting.advance_voting.email }}
          </button>
        </section>

        <section v-if="meeting.minutes_url" :class="card">
          <h3 :class="heading">{{ $t('general_meetings.minutes') }}</h3>
          <button :class="secondaryButton" @click="open(meeting.minutes_url)">{{ $t('general_meetings.open_minutes') }}</button>
        </section>

        <!-- The agenda -->
        <section :class="card">
          <h3 :class="heading">{{ $t('general_meetings.agenda') }}</h3>
          <p v-if="!meeting.agenda.length" class="text-sm text-haven-blue/60 dark:text-white/60">{{ $t('general_meetings.no_agenda') }}</p>

          <ol class="divide-y divide-gray-100 dark:divide-white/10">
            <li v-for="item in meeting.agenda" :key="item.number" class="py-3 space-y-1.5">
              <div class="flex items-start gap-3">
                <span class="shrink-0 w-6 text-sm font-black text-haven-blue/50 dark:text-white/50">{{ item.number }}.</span>
                <div class="min-w-0 flex-1 space-y-1.5">
                  <p class="text-sm font-black text-haven-blue dark:text-haven-white">{{ item.title }}</p>
                  <p v-if="item.type !== 'info'" class="text-[11px] font-bold uppercase tracking-wider text-haven-blue/50 dark:text-white/50">
                    {{ $t(`general_meetings.types.${item.type}`) }}
                  </p>
                  <p v-if="item.description" class="text-sm text-haven-blue/70 dark:text-white/70 whitespace-pre-line">{{ item.description }}</p>
                  <p v-if="item.candidates.length" class="text-sm text-haven-blue/70 dark:text-white/70">
                    {{ $t('general_meetings.candidates') }}: {{ item.candidates.join(', ') }}
                  </p>
                  <button v-if="item.document_url" class="text-xs font-bold underline text-haven-blue dark:text-haven-yellow cursor-pointer" @click="open(item.document_url)">
                    {{ $t('general_meetings.document') }}
                  </button>
                  <div v-if="item.result" class="flex flex-wrap items-center gap-2 pt-1">
                    <span class="px-2 py-0.5 rounded-full text-[11px] font-black" :class="outcomeClass(item.result.outcome)">
                      {{ $t(`general_meetings.outcomes.${item.result.outcome}`, {name: item.result.elected}) }}<template v-if="item.result.by_lot"> ({{ $t('general_meetings.result.by_lot') }})</template>
                    </span>
                    <span class="text-xs text-haven-blue/70 dark:text-white/70">
                      {{ resultLine(item.result) }}<template v-if="item.result.by_mail"> · {{ $t('general_meetings.result.by_mail', {count: item.result.by_mail}) }}</template>
                    </span>
                  </div>
                </div>
              </div>
            </li>
          </ol>
        </section>
      </template>
    </div>
  </AppLayout>
</template>
