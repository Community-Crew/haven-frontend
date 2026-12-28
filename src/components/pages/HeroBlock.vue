<script setup lang="ts">
import type {HeroBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageLink from './PageLink.vue'

// asTitle: it opens the page, so its title is the title of the page.
defineProps<{ block: HeroBlock; asTitle?: boolean }>()

const localized = useLocalized()
</script>

<template>
  <section class="relative overflow-hidden rounded-2xl bg-haven-blue text-white px-6 md:px-12"
           :class="block.image_url ? 'py-20 md:py-28' : 'py-12 md:py-16'">
    <template v-if="block.image_url">
      <img :src="block.image_url" alt="" class="absolute inset-0 w-full h-full object-cover"/>
      <div class="absolute inset-0 bg-haven-blue/65"/>
    </template>

    <div class="relative max-w-2xl">
      <component :is="asTitle ? 'h1' : 'h2'" class="text-3xl md:text-5xl font-bold">{{ localized(block, 'title') }}</component>
      <p v-if="localized(block, 'subtitle')" class="mt-4 text-base md:text-lg text-white/85">{{ localized(block, 'subtitle') }}</p>
      <PageLink
          v-if="block.button_url && localized(block, 'button_label')"
          :url="block.button_url"
          class="inline-block mt-8 px-6 py-3 rounded-lg bg-haven-yellow text-haven-blue font-semibold hover:bg-haven-yellow/90"
      >
        {{ localized(block, 'button_label') }}
      </PageLink>
    </div>
  </section>
</template>
