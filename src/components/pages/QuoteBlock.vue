<script setup lang="ts">
import type {QuoteBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'

defineProps<{ block: QuoteBlock }>()

const localized = useLocalized()
</script>

<template>
  <figure class="max-w-2xl mx-auto text-center">
    <blockquote class="text-xl md:text-2xl font-bold text-haven-blue dark:text-white">“{{ localized(block, 'text') }}”</blockquote>
    <figcaption v-if="block.author" class="mt-3 text-sm text-slate-500 dark:text-slate-400">{{ block.author }}</figcaption>
  </figure>
</template>
