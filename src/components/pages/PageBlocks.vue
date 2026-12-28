<script setup lang="ts">
import {computed, type Component} from 'vue'
import type {PageBlock} from '@/types/publicPage.ts'
import {blockRows} from '@/utils/blockRows.ts'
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

const props = defineProps<{ blocks: PageBlock[]; hasTitle?: boolean }>()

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

const rows = computed(() => blockRows(props.blocks.filter(block => components[block.type])))
</script>

<template>
  <div class="space-y-14 md:space-y-20">
    <div
        v-for="(row, index) in rows"
        :key="index"
        :class="{
          'max-w-3xl mx-auto': row.layout === 'centred',
          'grid gap-14 md:grid-cols-2 md:gap-12 lg:gap-20': row.layout === 'pair',
        }"
    >
      <component
          :is="components[block.type]"
          v-for="(block, blockIndex) in row.blocks"
          :key="blockIndex"
          :block="block"
          v-bind="block.type === 'hero' ? {asTitle: index === 0 && !hasTitle} : {}"
          class="min-w-0"
      />
    </div>
  </div>
</template>
