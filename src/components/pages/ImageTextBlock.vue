<script setup lang="ts">
import type {ImageTextBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import BlockTitle from './BlockTitle.vue'
import PageHtml from './PageHtml.vue'

defineProps<{ block: ImageTextBlock }>()

const localized = useLocalized()
</script>

<template>
  <section class="grid gap-6 md:gap-10 items-center" :class="block.image_url ? 'md:grid-cols-2' : ''">
    <img
        v-if="block.image_url"
        :src="block.image_url"
        :alt="localized(block, 'alt')"
        loading="lazy"
        class="w-full aspect-[4/3] object-cover rounded-3xl"
        :class="block.image_side === 'right' ? 'md:order-2' : ''"
    />
    <div>
      <BlockTitle :block="block"/>
      <PageHtml :html="localized(block, 'content')"/>
    </div>
  </section>
</template>
