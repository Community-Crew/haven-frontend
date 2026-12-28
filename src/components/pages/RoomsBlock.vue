<script setup lang="ts">
import type {RoomsBlock} from '@/types/publicPage.ts'
import type {Room} from '@/types/room.ts'
import {roomService} from '@/services/roomService.ts'
import {useLiveBlock} from '@/composables/useLiveBlock.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import BlockTitle from './BlockTitle.vue'

defineProps<{ block: RoomsBlock }>()

const {items: rooms, isLoading} = useLiveBlock<Room>(async () => (await roomService.getRooms(1)).data)

// Without the rooms' pictures: those are all the same logo card for now.
const colours = [
  'bg-haven-yellow text-haven-blue',
  'bg-haven-pink text-haven-blue',
  'bg-haven-light-blue text-haven-blue',
  'bg-haven-green text-white',
  'bg-haven-red text-haven-blue',
]
</script>

<template>
  <section v-if="isLoading || rooms.length">
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <!-- Four in a row rather than one left over. -->
    <div class="grid sm:grid-cols-2 gap-4" :class="rooms.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'">
      <div v-for="(room, index) in rooms" :key="room.id" class="rounded-xl p-6" :class="colours[index % colours.length]">
        <h3 class="haven-title text-2xl">{{ room.name }}</h3>
        <p class="mt-1 text-sm">{{ room.location }}</p>
        <p class="mt-4">{{ room.description }}</p>
      </div>
    </div>
  </section>
</template>
