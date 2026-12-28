<script setup lang="ts">
import {computed, onUnmounted, watch} from 'vue'
import type {PublicPage} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageBlocks from './PageBlocks.vue'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/dm-serif-display/latin-ext-400.css'

const props = defineProps<{ page: PublicPage }>()

const localized = useLocalized()

const siteTitle = document.title
const title = computed(() => localized(props.page, 'title'))
// A banner at the top is the title: two under each other says it twice.
const opensWithHero = computed(() => props.page.blocks[0]?.type === 'hero')

// For search engines, which do run JavaScript. Link previews don't: the API
// serves those (docs/public-pages.md there).
const description = document.createElement('meta')
description.name = 'description'
document.head.append(description)

watch(() => [localized(props.page, 'seo_title') || title.value, localized(props.page, 'summary')] as const, ([tabTitle, summary]) => {
  document.title = `${tabTitle} - ${siteTitle}`
  description.content = summary
}, {immediate: true})
onUnmounted(() => {
  document.title = siteTitle
  description.remove()
})
</script>

<template>
  <article class="space-y-10">
    <header v-if="!opensWithHero" class="max-w-3xl">
      <h1 class="haven-title text-4xl md:text-5xl text-haven-blue dark:text-white">{{ title }}</h1>
      <p v-if="localized(page, 'summary')" class="mt-3 text-base text-slate-500 dark:text-slate-400">{{ localized(page, 'summary') }}</p>
    </header>
    <PageBlocks :blocks="page.blocks" :has-title="!opensWithHero"/>
  </article>
</template>
