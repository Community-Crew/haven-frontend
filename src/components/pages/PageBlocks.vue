<script setup lang="ts">
import type {Component} from 'vue'
import type {PageBlock} from '@/types/publicPage.ts'
import RichTextBlock from './RichTextBlock.vue'
import HeroBlock from './HeroBlock.vue'
import ImageTextBlock from './ImageTextBlock.vue'
import GalleryBlock from './GalleryBlock.vue'
import CardsBlock from './CardsBlock.vue'
import ButtonsBlock from './ButtonsBlock.vue'
import QuoteBlock from './QuoteBlock.vue'
import VideoBlock from './VideoBlock.vue'
import RoomsBlock from './RoomsBlock.vue'
import AgendaBlock from './AgendaBlock.vue'
import BoardBlock from './BoardBlock.vue'
import FaqBlock from './FaqBlock.vue'

defineProps<{ blocks: PageBlock[]; hasTitle?: boolean }>()

// A type that isn't here is skipped: the installed app can be older than
// the API.
const components: Partial<Record<string, Component>> = {
  rich_text: RichTextBlock,
  hero: HeroBlock,
  image_text: ImageTextBlock,
  gallery: GalleryBlock,
  cards: CardsBlock,
  buttons: ButtonsBlock,
  quote: QuoteBlock,
  video: VideoBlock,
  rooms: RoomsBlock,
  agenda: AgendaBlock,
  board: BoardBlock,
  faq: FaqBlock,
}
</script>

<template>
  <div class="space-y-14 md:space-y-20">
    <template v-for="(block, index) in blocks" :key="index">
      <component :is="components[block.type]" v-if="components[block.type]" :block="block" v-bind="block.type === 'hero' ? {asTitle: index === 0 && !hasTitle} : {}"/>
    </template>
  </div>
</template>
