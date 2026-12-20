<script setup lang="ts">
import {computed, nextTick, onMounted, onUnmounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {agendaService} from '@/services/agendaService.ts'
import {activityService, type UpcomingActivity} from '@/services/activityService.ts'
import type {Agenda} from '@/types/agenda.ts'
import {
  addDays,
  dayKey,
  flattenAgendas,
  groupByDay,
  isOngoing,
  relativeDay,
  startOfDay,
  type TimelineItem,
} from '@/utils/agendaTimeline.ts'

/**
 * The new agenda screen (agenda design "new"): what's next at the top, a
 * two-week strip to jump to a day, and everything grouped by day with who
 * organises it and whether you're going.
 */

// The API pages by agenda; there are only a handful, so all of them are
// loaded and the cap is just a safety net.
const MAX_PAGES = 10
const STRIP_DAYS = 14

const route = useRoute()
const router = useRouter()
const {t, locale} = useI18n()

const agendas = ref<Agenda[]>([])
const mine = ref<UpcomingActivity[]>([])
const isLoading = ref(true)
const hasError = ref(false)
const now = ref(new Date())

type Filter = { kind: 'all' } | { kind: 'going' } | { kind: 'agenda', slug: string } | { kind: 'organisation', id: number }
const filter = ref<Filter>({kind: 'all'})

const load = async () => {
  isLoading.value = true
  hasError.value = false

  try {
    const loaded: Agenda[] = []
    let page = 1
    let next: string | null = null

    do {
      const response = await agendaService.getAgendas(page)
      loaded.push(...(response.data || []))
      next = response.links?.next || null
      page++
    } while (next && page <= MAX_PAGES)

    agendas.value = loaded
  } catch (error) {
    console.error('Could not load the agenda:', error)
    hasError.value = true
  } finally {
    isLoading.value = false
  }

  // Only adds the "going" marks: the agenda works without it.
  activityService.mine()
      .then((activities) => mine.value = activities)
      .catch(() => mine.value = [])
}

const allItems = computed(() => flattenAgendas(agendas.value, now.value))

const myStatus = computed(() => new Map(mine.value.map((entry) => [entry.activity.id, entry])))

const agendaOptions = computed(() => {
  const seen = new Map<string, string>()
  for (const item of allItems.value) seen.set(item.agenda.slug, item.agenda.name)
  return [...seen].map(([slug, name]) => ({slug, name}))
})

const organisationOptions = computed(() => {
  const seen = new Map<number, string>()
  for (const item of allItems.value) {
    if (item.organisation) seen.set(item.organisation.id, item.organisation.name)
  }
  return [...seen].map(([id, name]) => ({id, name})).sort((a, b) => a.name.localeCompare(b.name))
})

const matches = (item: TimelineItem): boolean => {
  const current = filter.value
  switch (current.kind) {
    case 'going':
      return myStatus.value.has(item.id)
    case 'agenda':
      return item.agenda.slug === current.slug
    case 'organisation':
      return item.organisation?.id === current.id
    default:
      return true
  }
}

const items = computed(() => allItems.value.filter(matches))
const days = computed(() => groupByDay(items.value, now.value))
const upNext = computed(() => items.value[0] ?? null)

// Agendas and organisations only when there's more than one to choose.
const filterOptions = computed(() => [
  {filter: {kind: 'all'} as Filter, label: t('agendas.show_all')},
  ...(mine.value.length > 0 ? [{filter: {kind: 'going'} as Filter, label: `✓ ${t('agendas.timeline.filter_going')}`}] : []),
  ...(agendaOptions.value.length > 1
      ? agendaOptions.value.map((agenda) => ({filter: {kind: 'agenda', slug: agenda.slug} as Filter, label: agenda.name}))
      : []),
  ...(organisationOptions.value.length > 1
      ? organisationOptions.value.map((organisation) => ({filter: {kind: 'organisation', id: organisation.id} as Filter, label: `${t('agendas.timeline.by')} ${organisation.name}`}))
      : []),
])

const isActive = (candidate: Filter) => JSON.stringify(candidate) === JSON.stringify(filter.value)

const setFilter = (next: Filter) => {
  filter.value = next
  const query = {...route.query}
  delete query.agenda
  if (next.kind === 'agenda') query.agenda = next.slug
  router.replace({query})
}

// The next two weeks, each marked when something's on.
const strip = computed(() => {
  const daysWithItems = new Set(days.value.map((day) => day.key))
  const today = startOfDay(now.value)

  return Array.from({length: STRIP_DAYS}, (_, offset) => {
    const date = addDays(today, offset)
    const key = dayKey(date)
    return {key, date, hasItems: daysWithItems.has(key)}
  })
})

const jumpTo = async (key: string) => {
  await nextTick()
  document.getElementById(`day-${key}`)?.scrollIntoView({behavior: 'smooth', block: 'start'})
}

// Formatting follows the app's language, not the device's.
const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale.value, options).format(date)

const time = (date: Date) => format(date, {hour: '2-digit', minute: '2-digit', hour12: false})

const dayTitle = (date: Date) => {
  const relative = relativeDay(date, now.value)
  return relative ? t(`agendas.timeline.${relative}`) : format(date, {weekday: 'long'})
}

const dayDate = (date: Date) => format(date, {day: 'numeric', month: 'long'})

const upNextWhen = (item: TimelineItem) => {
  if (isOngoing(item, now.value)) return t('agendas.timeline.now_until', {time: time(item.end)})
  const relative = relativeDay(item.start, now.value)
  const day = relative ? t(`agendas.timeline.${relative}`) : format(item.start, {weekday: 'long', day: 'numeric', month: 'long'})
  return `${day} · ${time(item.start)}`
}

type Status = { label: string, tone: 'going' | 'waitlist' | 'open' | 'full' }

const status = (item: TimelineItem): Status | null => {
  const own = myStatus.value.get(item.id)
  if (own?.status === 'registered') return {label: t('agendas.timeline.going'), tone: 'going'}
  if (own?.status === 'waitlisted') return {label: t('agendas.timeline.on_waitlist', {position: own.waitlist_position ?? '?'}), tone: 'waitlist'}

  const registration = item.registration
  if (!registration?.is_open) return null
  if (registration.spots_left === 0) return {label: t('agendas.timeline.full'), tone: 'full'}
  if (registration.spots_left !== null && registration.spots_left <= 5) {
    return {label: t('agendas.timeline.spots_left', {count: registration.spots_left}, registration.spots_left), tone: 'open'}
  }
  return {label: t('agendas.timeline.sign_up'), tone: 'open'}
}

const statusClass: Record<Status['tone'], string> = {
  going: 'bg-haven-green text-white',
  waitlist: 'bg-haven-yellow text-haven-blue',
  open: 'bg-haven-blue text-white dark:bg-haven-white dark:text-haven-blue',
  full: 'bg-haven-pink text-haven-blue',
}

const palette = ['bg-haven-pink', 'bg-haven-yellow', 'bg-haven-light-blue', 'bg-haven-red', 'bg-haven-green', 'bg-haven-blue']
const placeholder = (id: number) => palette[id % palette.length]!

const open = (item: TimelineItem) => {
  router.push({name: 'agenda.item', params: {agendaSlug: item.agenda.slug, itemId: item.id}})
}

// Keeps "now" and "today" right when the app stays open.
let clock: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  if (route.query.agenda) filter.value = {kind: 'agenda', slug: String(route.query.agenda)}
  load()
  clock = setInterval(() => now.value = new Date(), 60_000)
})

onUnmounted(() => clearInterval(clock))
</script>

<template>
  <div class="space-y-6">
    <div v-if="isLoading" class="text-center py-20 font-black text-haven-blue/30 dark:text-haven-white/40 animate-pulse text-sm">
      {{ $t('general.loading') }}
    </div>

    <div v-else-if="hasError" class="rounded-2xl border-2 border-haven-red p-5 text-sm font-bold text-haven-red flex items-center justify-between gap-4">
      <span>{{ $t('agendas.timeline.load_failed') }}</span>
      <button type="button" @click="load" class="px-3 py-1.5 rounded-lg border-2 border-haven-red font-black text-xs uppercase cursor-pointer">
        {{ $t('agendas.timeline.retry') }}
      </button>
    </div>

    <template v-else>
      <!-- Up next -->
      <button
          v-if="upNext"
          type="button"
          @click="open(upNext)"
          class="group w-full text-left grid grid-cols-1 sm:grid-cols-5 overflow-hidden rounded-3xl border-2 border-haven-blue bg-white shadow-[6px_6px_0px_0px_#091d4b] transition-all hover:-translate-y-0.5 hover:shadow-[8px_8px_0px_0px_#091d4b] cursor-pointer dark:bg-slate-800 dark:border-white/10 dark:shadow-none"
      >
        <div class="sm:col-span-2 relative aspect-video sm:aspect-auto sm:min-h-48 border-b-2 sm:border-b-0 sm:border-r-2 border-haven-blue dark:border-white/10" :class="upNext.image_url ? '' : placeholder(upNext.id)">
          <img v-if="upNext.image_url" :src="upNext.image_url" alt="" class="absolute inset-0 h-full w-full object-cover"/>
          <span class="absolute top-3 left-3 rounded-lg bg-haven-yellow px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-haven-blue border-2 border-haven-blue">
            {{ isOngoing(upNext, now) ? $t('agendas.timeline.happening_now') : $t('agendas.timeline.up_next') }}
          </span>
        </div>
        <div class="sm:col-span-3 p-5 sm:p-6 flex flex-col gap-3 justify-center">
          <p class="text-xs font-black uppercase tracking-wider text-haven-red dark:text-haven-pink">{{ upNextWhen(upNext) }}</p>
          <h3 class="text-xl sm:text-2xl font-black leading-tight text-haven-blue dark:text-haven-white">{{ upNext.title }}</h3>
          <p v-if="upNext.short_description" class="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{{ upNext.short_description }}</p>
          <div class="flex flex-wrap items-center gap-2 text-xs font-bold text-haven-blue/70 dark:text-haven-white/60">
            <span v-if="upNext.organisation">{{ upNext.organisation.name }}</span>
            <span v-if="upNext.organisation" aria-hidden="true">·</span>
            <span>{{ upNext.agenda.name }}</span>
            <span v-if="status(upNext)" class="ml-auto rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wide" :class="statusClass[status(upNext)!.tone]">
              {{ status(upNext)!.label }}
            </span>
          </div>
        </div>
      </button>

      <!-- Two-week strip -->
      <nav :aria-label="$t('agendas.timeline.jump_to_day')" class="-mx-4 px-4 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
            v-for="day in strip"
            :key="day.key"
            type="button"
            :disabled="!day.hasItems"
            @click="jumpTo(day.key)"
            class="shrink-0 w-12 rounded-xl border-2 py-2 flex flex-col items-center gap-0.5 transition-all"
            :class="day.hasItems
              ? 'border-haven-blue bg-white text-haven-blue shadow-[2px_2px_0px_0px_#091d4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer dark:bg-slate-800 dark:text-haven-white dark:border-white/20 dark:shadow-none'
              : 'border-haven-blue/10 text-haven-blue/30 dark:border-white/5 dark:text-white/20'"
        >
          <span class="text-[10px] font-black uppercase">{{ format(day.date, {weekday: 'short'}) }}</span>
          <span class="text-base font-black leading-none">{{ day.date.getDate() }}</span>
          <span class="h-1.5 w-1.5 rounded-full" :class="day.hasItems ? 'bg-haven-red' : 'bg-transparent'"></span>
        </button>
      </nav>

      <!-- Filters -->
      <div class="-mx-4 px-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
            v-for="option in filterOptions"
            :key="JSON.stringify(option.filter)"
            type="button"
            @click="setFilter(option.filter)"
            :aria-pressed="isActive(option.filter)"
            class="shrink-0 whitespace-nowrap rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-colors cursor-pointer"
            :class="isActive(option.filter)
              ? 'border-haven-blue bg-haven-blue text-white dark:border-haven-yellow dark:bg-haven-yellow dark:text-haven-blue'
              : 'border-haven-blue/20 bg-white text-haven-blue hover:border-haven-blue dark:bg-slate-800 dark:text-haven-white dark:border-white/10'"
        >
          {{ option.label }}
        </button>
      </div>

      <!-- Days -->
      <section v-for="day in days" :key="day.key" :id="`day-${day.key}`" class="scroll-mt-4 space-y-3">
        <h3 class="flex items-baseline gap-2 text-haven-blue dark:text-haven-white">
          <span class="text-lg font-black capitalize">{{ dayTitle(day.date) }}</span>
          <span class="text-xs font-bold text-haven-blue/50 dark:text-white/40">{{ dayDate(day.date) }}</span>
        </h3>

        <ul class="space-y-2.5">
          <li v-for="item in day.items" :key="item.id">
            <button
                type="button"
                @click="open(item)"
                class="w-full text-left flex items-stretch gap-3 sm:gap-4 rounded-2xl border-2 border-haven-blue bg-white p-3 shadow-[3px_3px_0px_0px_#091d4b] transition-all hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#091d4b] cursor-pointer dark:bg-slate-800 dark:border-white/10 dark:shadow-none dark:hover:border-white/25"
            >
              <div class="w-14 shrink-0 flex flex-col items-center justify-center rounded-xl py-2"
                   :class="isOngoing(item, now) ? 'bg-haven-red text-white' : 'bg-haven-blue/5 text-haven-blue dark:bg-white/5 dark:text-haven-white'">
                <span v-if="isOngoing(item, now)" class="text-[10px] font-black uppercase tracking-wider">{{ $t('agendas.timeline.now') }}</span>
                <span v-else class="text-sm font-black">{{ time(item.start) }}</span>
                <span class="text-[10px] font-bold opacity-60">{{ time(item.end) }}</span>
              </div>

              <div class="min-w-0 flex-1 flex flex-col justify-center gap-1">
                <p class="font-black leading-tight text-haven-blue dark:text-haven-white line-clamp-2">{{ item.title }}</p>
                <p class="text-xs font-semibold text-haven-blue/60 dark:text-white/50 truncate">
                  <template v-if="item.organisation">{{ item.organisation.name }} · </template>{{ item.agenda.name }}
                </p>
                <span v-if="status(item)" class="self-start rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide" :class="statusClass[status(item)!.tone]">
                  {{ status(item)!.label }}
                </span>
              </div>

              <!-- Only a real image: a plain colour block just takes room from the title. -->
              <img v-if="item.image_url" :src="item.image_url" alt="" loading="lazy"
                   class="w-16 sm:w-20 shrink-0 self-stretch rounded-xl border-2 border-haven-blue object-cover dark:border-white/10"/>
            </button>
          </li>
        </ul>
      </section>

      <p v-if="days.length === 0" class="py-12 text-center text-sm font-bold text-haven-blue/50 dark:text-white/40">
        {{ filter.kind === 'all' ? $t('agendas.timeline.empty') : $t('agendas.timeline.empty_filtered') }}
      </p>
    </template>
  </div>
</template>
