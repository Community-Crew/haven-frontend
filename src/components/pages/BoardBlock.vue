<script setup lang="ts">
import type {BoardBlock, BoardMember} from '@/types/publicPage.ts'
import {publicPageService} from '@/services/publicPageService.ts'
import {useLiveBlock} from '@/composables/useLiveBlock.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import BlockTitle from './BlockTitle.vue'

const props = defineProps<{ block: BoardBlock }>()

const {items: members, isLoading} = useLiveBlock<BoardMember>(async () =>
    (await publicPageService.getBoard()).filter(member =>
        props.block.show === 'all' || (props.block.show === 'board') === (member.organisation === null)))
</script>

<template>
  <section v-if="isLoading || members.length">
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <ul class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
      <li v-for="(member, index) in members" :key="index" class="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 shadow-sm p-5">
        <p class="font-black text-haven-blue dark:text-white">{{ member.name }}</p>
        <p class="text-sm text-slate-600 dark:text-slate-300">{{ member.title }}</p>
        <p v-if="member.organisation" class="text-xs text-slate-500 dark:text-slate-400">{{ member.organisation }}</p>
      </li>
    </ul>
  </section>
</template>
