<script setup lang="ts">
import type {RoomsBlock} from '@/types/publicPage.ts'
import type {Room} from '@/types/room.ts'
import {roomService} from '@/services/roomService.ts'
import {useLiveBlock} from '@/composables/useLiveBlock.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import BlockTitle from './BlockTitle.vue'

defineProps<{ block: RoomsBlock }>()

const {items: rooms, isLoading} = useLiveBlock<Room>(async () => (await roomService.getRooms(1)).data)
</script>

<template>
  <section v-if="isLoading || rooms.length">
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      <div v-for="room in rooms" :key="room.id" class="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 shadow-sm">
        <img v-if="room.image_url" :src="room.image_url" alt="" loading="lazy" class="w-full aspect-[3/2] object-cover"/>
        <div class="p-5">
          <h3 class="font-black text-haven-blue dark:text-white">{{ room.name }}</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">📍 {{ room.location }}</p>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">{{ room.description }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
