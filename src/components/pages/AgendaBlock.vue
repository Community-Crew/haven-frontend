<script setup lang="ts">
import {useI18n} from 'vue-i18n'
import type {AgendaBlock} from '@/types/publicPage.ts'
import type {AgendaItem} from '@/types/agendaItem.ts'
import {agendaService} from '@/services/agendaService.ts'
import {useLiveBlock} from '@/composables/useLiveBlock.ts'
import {parseApiDate, upcomingItems} from '@/utils/upcomingItems.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import BlockTitle from './BlockTitle.vue'

const props = defineProps<{ block: AgendaBlock }>()

const {locale} = useI18n()

const {items, isLoading} = useLiveBlock<AgendaItem>(async () =>
    upcomingItems((await agendaService.getAgendas()).data, props.block.agenda_id, props.block.limit))

const when = (item: AgendaItem) => parseApiDate(item.start_date)
    .toLocaleString(locale.value === 'nl' ? 'nl-NL' : 'en-GB', {weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'})
</script>

<template>
  <section>
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <p v-if="!isLoading && !items.length" class="text-sm text-slate-500 dark:text-slate-400">{{ $t('public_page.no_activities') }}</p>
    <ul v-if="items.length" class="max-w-3xl border-t border-slate-200 dark:border-white/10">
      <li v-for="item in items" :key="item.id" class="grid gap-1 sm:grid-cols-[14rem_1fr] sm:gap-6 border-b border-slate-200 dark:border-white/10 py-4">
        <p class="text-slate-600 dark:text-slate-300">{{ when(item) }}</p>
        <div>
        <h3 class="font-bold text-haven-blue dark:text-white">{{ item.title }}</h3>
        <p v-if="item.short_description" class="mt-1 text-sm text-slate-600 dark:text-slate-300">{{ item.short_description }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>
