<script setup lang="ts">
import type {GalleryBlock} from '@/types/publicPage.ts'
import BlockTitle from './BlockTitle.vue'

defineProps<{ block: GalleryBlock }>()
</script>

<template>
  <section v-if="block.image_urls.length">
    <BlockTitle :block="block"/>
    <div class="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
      <a v-for="url in block.image_urls" :key="url" :href="url" target="_blank" rel="noopener noreferrer">
        <img :src="url" alt="" loading="lazy" class="w-full aspect-square object-cover rounded-2xl hover:opacity-90 transition-opacity"/>
      </a>
    </div>
  </section>
</template>
