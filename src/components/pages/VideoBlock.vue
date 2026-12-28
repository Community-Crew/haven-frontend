<script setup lang="ts">
import {computed, ref} from 'vue'
import type {VideoBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import BlockTitle from './BlockTitle.vue'

const props = defineProps<{ block: VideoBlock }>()

const localized = useLocalized()

// Nothing is loaded from YouTube or Vimeo until the visitor presses play.
const isPlaying = ref(false)

const embedUrl = computed(() => {
  const id = encodeURIComponent(props.block.video_id)

  return props.block.provider === 'vimeo'
      ? `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`
      : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
})
</script>

<template>
  <section class="max-w-3xl mx-auto">
    <BlockTitle :block="block"/>
    <div class="aspect-video rounded-3xl overflow-hidden bg-haven-blue">
      <iframe
          v-if="isPlaying"
          :src="embedUrl"
          :title="localized(block, 'title') || $t('public_page.video')"
          class="w-full h-full"
          allow="autoplay; fullscreen; picture-in-picture"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
      />
      <button
          v-else
          type="button"
          class="w-full h-full flex flex-col items-center justify-center gap-3 text-white cursor-pointer hover:bg-white/5 transition-colors"
          @click="isPlaying = true"
      >
        <span class="text-5xl" aria-hidden="true">▶</span>
        <span class="text-sm font-bold">{{ $t('public_page.play', {provider: block.provider === 'vimeo' ? 'Vimeo' : 'YouTube'}) }}</span>
      </button>
    </div>
  </section>
</template>
