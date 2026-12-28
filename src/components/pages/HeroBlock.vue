<script setup lang="ts">
import type {HeroBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageLink from './PageLink.vue'

// asTitle: it opens the page, so its title is the title of the page.
defineProps<{ block: HeroBlock; asTitle?: boolean }>()

const localized = useLocalized()
</script>

<template>
  <section class="grid overflow-hidden rounded-2xl bg-haven-blue text-white md:grid-cols-[1fr_44%]">
    <div class="px-6 py-10 md:px-12 md:py-20">
      <component :is="asTitle ? 'h1' : 'h2'" class="haven-title text-4xl md:text-6xl text-haven-yellow">{{ localized(block, 'title') }}</component>
      <p v-if="localized(block, 'subtitle')" class="mt-4 max-w-xl md:text-lg text-white/90">{{ localized(block, 'subtitle') }}</p>
      <PageLink
          v-if="block.button_url && localized(block, 'button_label')"
          :url="block.button_url"
          class="inline-block mt-8 px-6 py-3 rounded-lg bg-haven-yellow text-haven-blue font-semibold hover:bg-haven-yellow/90"
      >
        {{ localized(block, 'button_label') }}
      </PageLink>
    </div>

    <img v-if="block.image_url" :src="block.image_url" alt="" class="w-full h-56 md:h-full object-cover"/>
    <!-- The shapes from the Haven Community logo card, until there is a photo. -->
    <svg v-else viewBox="0 0 540 420" preserveAspectRatio="xMidYMax slice" class="w-full h-28 md:h-full" aria-hidden="true">
      <path class="hidden md:block fill-haven-light-blue" d="M40 0C120 70 250 110 370 100C450 93 510 70 540 50V0Z"/>
      <path class="hidden md:block fill-haven-red" d="M540 30V270C480 230 430 160 400 97C450 90 510 65 540 30Z"/>
      <path class="fill-haven-green" d="M0 420C70 330 260 270 400 420Z"/>
      <path class="fill-haven-pink" d="M270 420C290 320 370 270 450 275C490 277 520 290 540 305V420Z"/>
    </svg>
  </section>
</template>
