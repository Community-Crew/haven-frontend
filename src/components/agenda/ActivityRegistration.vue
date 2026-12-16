<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import type {AgendaItem, RegistrationAnswers} from '@/types/agendaItem'
import {activityService, type MyRegistration} from '@/services/activityService'
import RegistrationQuestions from '@/components/agenda/RegistrationQuestions.vue'

/**
 * Sign up for an activity, or join its waiting list when it's full,
 * answering its questions. The counts come with the agenda item; whether
 * *you* are signed up is fetched separately, since the agenda is public.
 */
const props = defineProps<{ item: AgendaItem; agendaSlug: string }>()
const {t} = useI18n()

const info = computed(() => props.item.registration!)
const questions = computed(() => info.value.questions ?? [])
const mine = ref<MyRegistration | null>(null)
const isBusy = ref(false)
const error = ref<string | null>(null)
const fieldErrors = ref<Record<string, string[]>>({})

// The form opens on "Sign up" when there are questions, or on "Change answers".
const isFormOpen = ref(false)
const answers = ref<RegistrationAnswers>({})

const spotsLeft = computed(() => mine.value?.spots_left ?? info.value.spots_left)
const isFull = computed(() => spotsLeft.value === 0)

const deadline = computed(() => info.value.deadline
    ? new Date(info.value.deadline).toLocaleString([], {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'})
    : null)

onMounted(async () => {
  try {
    mine.value = await activityService.registration(props.item.id)
  } catch (e) {
    console.error('Could not load your registration:', e)
  }
})

async function run(action: () => Promise<MyRegistration>) {
  isBusy.value = true
  error.value = null
  fieldErrors.value = {}
  try {
    mine.value = await action()
    isFormOpen.value = false
  } catch (e: any) {
    console.error('Registration failed:', e)
    if (e?.response?.status === 422 && e.response.data?.errors && typeof e.response.data.errors === 'object') {
      fieldErrors.value = e.response.data.errors
      return
    }
    const code = e?.response?.data?.errors
    error.value = typeof code === 'string' ? `activities.errors.${code}` : 'activities.errors.generic'
  } finally {
    isBusy.value = false
  }
}

function startSignUp() {
  if (!questions.value.length) {
    run(() => activityService.register(props.item.id))
    return
  }
  answers.value = {}
  isFormOpen.value = true
}

function editAnswers() {
  answers.value = {...(mine.value?.answers ?? {})}
  isFormOpen.value = true
}

function submit() {
  run(() => mine.value?.status
      ? activityService.updateAnswers(props.item.id, answers.value)
      : activityService.register(props.item.id, answers.value))
}

function cancel() {
  if (!confirm(mine.value?.status === 'waitlisted' ? t('activities.leave_waitlist_confirm') : t('activities.cancel_confirm'))) return
  run(() => activityService.cancel(props.item.id))
}

const answerText = (value: string | boolean | undefined) =>
    value === true ? t('activities.yes') : value === false ? t('activities.no') : value
</script>

<template>
  <div class="rounded-2xl border-2 border-haven-blue dark:border-white/10 p-4 space-y-3 bg-haven-white/40 dark:bg-slate-900/40">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h4 class="text-xs font-black uppercase tracking-wide text-haven-blue dark:text-slate-100">{{ $t('activities.title') }}</h4>
        <p class="text-xs font-medium text-haven-blue/70 dark:text-slate-400">{{ $t(`activities.audience.${info.audience}`) }}</p>
      </div>
      <p class="text-right text-xs font-black text-haven-blue dark:text-slate-100 whitespace-nowrap">
        <template v-if="info.capacity === null">{{ $t('activities.registered_count', {count: info.registered_count}) }}</template>
        <template v-else-if="isFull">{{ $t('activities.full') }}</template>
        <template v-else>{{ $t('activities.spots_left', {count: spotsLeft}) }}</template>
      </p>
    </div>

    <p v-if="mine?.status === 'registered'" class="text-sm font-black text-haven-green dark:text-emerald-400">
      {{ mine.checked_in ? $t('activities.checked_in') : $t('activities.you_are_registered') }}
    </p>
    <p v-else-if="mine?.status === 'waitlisted'" class="text-sm font-black text-amber-700 dark:text-amber-400">
      {{ $t('activities.you_are_waitlisted', {position: mine.waitlist_position}) }}
    </p>
    <p v-else-if="mine?.refusal" class="text-xs font-bold text-haven-blue/70 dark:text-slate-400">
      {{ $t(`activities.errors.${mine.refusal}`) }}
    </p>

    <!-- Your answers, while signed up and not editing them. -->
    <dl v-if="mine?.status && !isFormOpen && questions.length" class="text-xs space-y-1">
      <div v-for="question in questions.filter(q => mine?.answers?.[q.id] !== undefined)" :key="question.id">
        <dt class="inline font-bold text-haven-blue/60 dark:text-slate-400">{{ question.label }}:</dt>
        <dd class="inline font-black text-haven-blue dark:text-slate-100"> {{ answerText(mine.answers?.[question.id]) }}</dd>
      </div>
    </dl>

    <form v-if="isFormOpen" class="space-y-3" @submit.prevent="submit">
      <RegistrationQuestions v-model="answers" :questions="questions" :errors="fieldErrors"/>
      <div class="flex flex-wrap gap-2">
        <button type="submit" :disabled="isBusy"
                class="px-4 py-2 rounded-xl bg-haven-blue text-haven-white dark:bg-haven-white dark:text-haven-blue text-sm font-black disabled:opacity-50 cursor-pointer">
          {{ mine?.status ? $t('activities.save_answers') : (isFull ? $t('activities.join_waitlist') : $t('activities.register')) }}
        </button>
        <button type="button" :disabled="isBusy" @click="isFormOpen = false"
                class="px-4 py-2 rounded-xl border border-haven-blue/20 dark:border-white/20 text-sm font-black text-haven-blue dark:text-haven-white cursor-pointer">
          {{ $t('activities.back') }}
        </button>
      </div>
    </form>

    <p v-if="deadline && info.is_open" class="text-xs font-medium text-haven-blue/60 dark:text-slate-400">
      {{ $t('activities.deadline', {date: deadline}) }}
    </p>

    <p v-if="error" class="text-xs font-bold text-haven-red">{{ $t(error) }}</p>

    <div v-if="mine && !isFormOpen" class="flex flex-wrap gap-2">
      <button v-if="!mine.status && !mine.refusal" type="button" :disabled="isBusy" @click="startSignUp"
              class="px-4 py-2 rounded-xl bg-haven-blue text-haven-white dark:bg-haven-white dark:text-haven-blue text-sm font-black disabled:opacity-50 cursor-pointer">
        {{ isFull ? $t('activities.join_waitlist') : $t('activities.register') }}
      </button>
      <button v-if="mine.status && mine.can_cancel && questions.length" type="button" :disabled="isBusy" @click="editAnswers"
              class="px-4 py-2 rounded-xl border border-haven-blue/20 dark:border-white/20 text-sm font-black text-haven-blue dark:text-haven-white disabled:opacity-50 cursor-pointer">
        {{ $t('activities.edit_answers') }}
      </button>
      <button v-if="mine.status && mine.can_cancel && !mine.checked_in" type="button" :disabled="isBusy" @click="cancel"
              class="px-4 py-2 rounded-xl border border-haven-blue/20 dark:border-white/20 text-sm font-black text-haven-blue dark:text-haven-white disabled:opacity-50 cursor-pointer">
        {{ mine.status === 'waitlisted' ? $t('activities.leave_waitlist') : $t('activities.cancel') }}
      </button>
    </div>

    <p v-if="mine?.status === 'registered' && !mine.checked_in" class="text-xs font-medium text-haven-blue/60 dark:text-slate-400">
      {{ $t('activities.bring_pass') }}
    </p>

    <!-- For the organiser, the commission and the board. -->
    <div v-if="mine?.can_manage" class="flex flex-wrap gap-2 pt-2 border-t border-haven-blue/10 dark:border-white/10">
      <router-link :to="{name: 'agenda.item.participants', params: {agendaSlug, itemId: item.id}}"
                   class="px-4 py-2 rounded-xl bg-haven-yellow text-haven-blue text-sm font-black">
        {{ $t('activities.participants.open') }}
      </router-link>
      <router-link :to="{name: 'user.member-card.scan', query: {activity: item.id}}"
                   class="px-4 py-2 rounded-xl border border-haven-blue/20 dark:border-white/20 text-sm font-black text-haven-blue dark:text-haven-white">
        {{ $t('activities.participants.scan') }}
      </router-link>
    </div>
  </div>
</template>
