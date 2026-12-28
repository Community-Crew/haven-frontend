<script setup lang="ts">
import type {HeroBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageLink from './PageLink.vue'

defineProps<{ block: HeroBlock }>()

const localized = useLocalized()
</script>

<template>
  <section class="relative overflow-hidden rounded-3xl bg-haven-blue text-white px-6 py-20 md:px-14 md:py-28">
    <template v-if="block.image_url">
      <img :src="block.image_url" alt="" class="absolute inset-0 w-full h-full object-cover"/>
      <div class="absolute inset-0 bg-haven-blue/65"/>
    </template>

    <div class="relative max-w-2xl">
      <h2 class="text-3xl md:text-5xl font-black tracking-tight">{{ localized(block, 'title') }}</h2>
      <p v-if="localized(block, 'subtitle')" class="mt-4 text-base md:text-lg text-white/85">{{ localized(block, 'subtitle') }}</p>
      <PageLink
          v-if="block.button_url && localized(block, 'button_label')"
          :url="block.button_url"
          class="inline-block mt-8 px-6 py-3 rounded-xl bg-haven-yellow text-haven-blue text-sm font-black hover:bg-haven-yellow/90 active:scale-[0.98] transition-all"
      >
        {{ localized(block, 'button_label') }}
      </PageLink>
    </div>
  </section>
</template>
