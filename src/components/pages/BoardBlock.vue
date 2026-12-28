<script setup lang="ts">
import type {BoardBlock} from '@/types/publicPage.ts'
import {publicPageService} from '@/services/publicPageService.ts'
import {useLiveBlock} from '@/composables/useLiveBlock.ts'
import {mergeBoardMembers, type BoardPerson} from '@/utils/mergeBoardMembers.ts'
import {brandTile} from '@/utils/brandColours.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import BlockTitle from './BlockTitle.vue'

const props = defineProps<{ block: BoardBlock }>()

const {items: members, isLoading} = useLiveBlock<BoardPerson>(async () =>
    mergeBoardMembers((await publicPageService.getBoard()).filter(member =>
        props.block.show === 'all' || (props.block.show === 'board') === (member.organisation === null))))
</script>

<template>
  <section v-if="isLoading || members.length">
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <ul class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <li v-for="(person, index) in members" :key="index" class="rounded-xl p-6" :class="brandTile(index)">
        <p class="haven-title text-2xl">{{ person.name }}</p>
        <p v-for="title in person.titles" :key="title" class="mt-1">{{ title }}</p>
        <p v-if="person.organisation" class="mt-3 text-sm">{{ person.organisation }}</p>
      </li>
    </ul>
  </section>
</template>
