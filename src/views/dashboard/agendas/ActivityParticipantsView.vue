<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import AppLayout from '@/layouts/AppLayout.vue'
import {activityService, type Participants} from '@/services/activityService'

/**
 * Who's coming, for the organiser, the commission and the board: totals for
 * the shopping list, and everyone's answers.
 */
const route = useRoute()
const router = useRouter()
const {t} = useI18n()
const itemId = Number(route.params.itemId)

const data = ref<Participants | null>(null)
const error = ref<string | null>(null)

const registered = computed(() => data.value?.participants.filter(p => p.status === 'registered') ?? [])
const waitlisted = computed(() => data.value?.participants.filter(p => p.status === 'waitlisted') ?? [])
const checkedIn = computed(() => registered.value.filter(p => p.checked_in_at).length)

onMounted(async () => {
  try {
    data.value = await activityService.participants(itemId)
  } catch (e: any) {
    console.error('Could not load participants:', e)
    error.value = e?.response?.status === 403 ? 'activities.participants.forbidden' : 'activities.errors.generic'
  }
})

const answerText = (value: string | boolean | undefined) =>
    value === true ? t('activities.yes') : value === false ? t('activities.no') : value

const countLabel = (key: string) => key === 'yes' ? t('activities.yes') : key === 'no' ? t('activities.no') : key

const back = () => router.push({name: 'agenda.item', params: {agendaSlug: route.params.agendaSlug, itemId}})
</script>

<template>
  <AppLayout>
    <div class="max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
      <button @click="back" class="text-xs font-black uppercase text-haven-blue/70 hover:text-haven-blue dark:text-haven-white/70 cursor-pointer">
        {{ $t('general.back') }}
      </button>

      <div class="flex items-end justify-between gap-4">
        <h2 class="text-2xl font-black text-haven-blue dark:text-haven-white">{{ $t('activities.participants.title') }}</h2>
        <router-link :to="{name: 'user.member-card.scan', query: {activity: itemId}}"
                     class="shrink-0 px-3 py-2 rounded-xl bg-haven-yellow text-haven-blue text-xs font-black">
          {{ $t('activities.participants.scan') }}
        </router-link>
      </div>

      <p v-if="error" class="text-sm font-bold text-haven-red">{{ $t(error) }}</p>
      <p v-else-if="!data" class="text-sm text-haven-blue/70 dark:text-white/70">{{ $t('general.loading') }}</p>

      <template v-else>
        <p class="text-sm font-black text-haven-blue dark:text-slate-100">
          {{ $t('activities.participants.counts', {registered: registered.length, checked_in: checkedIn, waiting: waitlisted.length}) }}
        </p>

        <!-- Totals: "vega: 5" for the shopping list. -->
        <div v-if="data.summary.length" class="grid gap-3 sm:grid-cols-2">
          <div v-for="question in data.summary" :key="question.id"
               class="rounded-2xl bg-white/60 dark:bg-slate-800 border border-gray-100 dark:border-white/10 p-4">
            <p class="text-xs font-black uppercase tracking-wide text-haven-blue/70 dark:text-slate-400">{{ question.label }}</p>
            <p v-for="(count, key) in question.counts" :key="key" class="flex justify-between text-sm font-bold text-haven-blue dark:text-slate-100">
              <span>{{ countLabel(String(key)) }}</span><span class="font-black">{{ count }}</span>
            </p>
          </div>
        </div>

        <ul class="divide-y divide-haven-blue/10 dark:divide-white/10 rounded-2xl bg-white/60 dark:bg-slate-800 border border-gray-100 dark:border-white/10">
          <li v-for="(person, index) in data.participants" :key="index" class="p-4 space-y-1">
            <div class="flex items-center justify-between gap-3">
              <span class="font-black text-haven-blue dark:text-slate-100 [overflow-wrap:anywhere]">{{ person.name }}</span>
              <span v-if="person.status === 'waitlisted'" class="text-xs font-black text-amber-700 dark:text-amber-400 whitespace-nowrap">
                {{ $t('activities.participants.waitlisted', {position: person.waitlist_position}) }}
              </span>
              <span v-else-if="person.checked_in_at" class="text-xs font-black text-haven-green dark:text-emerald-400 whitespace-nowrap">
                {{ $t('activities.participants.checked_in') }}
              </span>
            </div>
            <p v-for="question in data.questions.filter(q => person.answers[q.id] !== undefined)" :key="question.id"
               class="text-xs text-haven-blue/80 dark:text-slate-300">
              <span class="font-bold">{{ question.label }}:</span> {{ answerText(person.answers[question.id]) }}
            </p>
          </li>
          <li v-if="!data.participants.length" class="p-4 text-sm text-haven-blue/60 dark:text-slate-400">
            {{ $t('activities.participants.empty') }}
          </li>
        </ul>
        <p class="text-xs text-haven-blue/60 dark:text-slate-400">{{ $t('activities.participants.privacy') }}</p>
      </template>
    </div>
  </AppLayout>
</template>
