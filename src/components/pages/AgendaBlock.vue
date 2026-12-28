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
  <section class="rounded-2xl bg-haven-white text-haven-blue p-6 md:p-10 [&_h2]:!text-haven-blue">
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <p v-if="!isLoading && !items.length" class="text-sm">{{ $t('public_page.no_activities') }}</p>
    <ul v-if="items.length" class="border-t border-haven-blue/20">
      <li v-for="item in items" :key="item.id" class="grid gap-1 sm:grid-cols-[14rem_1fr] sm:gap-6 border-b border-haven-blue/20 py-4">
        <p class="font-semibold">{{ when(item) }}</p>
        <div>
        <h3 class="font-bold">{{ item.title }}</h3>
        <p v-if="item.short_description" class="mt-1 text-sm">{{ item.short_description }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>
