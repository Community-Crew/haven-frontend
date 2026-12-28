<script setup lang="ts">
import {computed, onUnmounted, watch} from 'vue'
import type {PublicPage} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageBlocks from './PageBlocks.vue'

const props = defineProps<{ page: PublicPage }>()

const localized = useLocalized()

const siteTitle = document.title
const title = computed(() => localized(props.page, 'title'))

watch(title, (value) => {
  document.title = `${value} - ${siteTitle}`
}, {immediate: true})
onUnmounted(() => {
  document.title = siteTitle
})
</script>

<template>
  <article class="space-y-10">
    <header class="max-w-3xl mx-auto">
      <h1 class="text-3xl md:text-4xl font-black text-haven-blue dark:text-white tracking-tight">{{ title }}</h1>
      <p v-if="localized(page, 'summary')" class="mt-3 text-base text-slate-500 dark:text-slate-400">{{ localized(page, 'summary') }}</p>
    </header>
    <PageBlocks :blocks="page.blocks"/>
  </article>
</template>
