<script setup lang="ts">
import {computed, onUnmounted, watch} from 'vue'
import type {PublicPage} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import {blockRows} from '@/utils/blockRows.ts'
import {SITE_NAME} from '@/utils/prerendered.ts'
import PageBlocks from './PageBlocks.vue'

const props = defineProps<{ page: PublicPage }>()

const localized = useLocalized()

const title = computed(() => localized(props.page, 'title'))
// A banner at the top is the title: two under each other says it twice.
const opensWithHero = computed(() => props.page.blocks[0]?.type === 'hero')
// Lines the title up with what is below it.
const startsCentred = computed(() => (blockRows(props.page.blocks)[0]?.layout ?? 'centred') === 'centred')

// Takes the place of the one the server may have sent.
document.head.querySelector('meta[name="description"][data-prerendered]')?.remove()
const description = document.createElement('meta')
description.name = 'description'
document.head.append(description)

watch(() => [localized(props.page, 'seo_title') || title.value, localized(props.page, 'summary')] as const, ([tabTitle, summary]) => {
  document.title = `${tabTitle} - ${SITE_NAME}`
  description.content = summary
}, {immediate: true})
onUnmounted(() => {
  document.title = SITE_NAME
  description.remove()
})
</script>

<template>
  <article class="space-y-10">
    <header v-if="!opensWithHero" :class="{'max-w-3xl mx-auto': startsCentred}">
      <h1 class="haven-title text-4xl md:text-5xl text-haven-blue dark:text-white">{{ title }}</h1>
      <p v-if="localized(page, 'summary')" class="mt-3 text-base text-slate-500 dark:text-slate-400">{{ localized(page, 'summary') }}</p>
    </header>
    <PageBlocks :blocks="page.blocks" :has-title="!opensWithHero"/>
  </article>
</template>
