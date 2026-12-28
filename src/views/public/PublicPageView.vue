<script setup lang="ts">
import {computed, onUnmounted, ref, watch} from 'vue'
import {useRouter} from 'vue-router'
import {isAxiosError} from 'axios'
import {publicPageService} from '@/services/publicPageService.ts'
import type {PublicPage} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import PageBlocks from '@/components/pages/PageBlocks.vue'

const props = defineProps<{ slug: string }>()

const localized = useLocalized()
const router = useRouter()

const page = ref<PublicPage | null>(null)
const isLoading = ref(true)
const error = ref<'not_found' | 'failed' | null>(null)

// The same component instance stays mounted when going from one page to
// another, so this follows the slug rather than loading once.
watch(() => props.slug, async (slug) => {
  page.value = null
  error.value = null
  isLoading.value = true

  try {
    const loaded = await publicPageService.getPage(slug)
    if (slug !== props.slug) return

    // An address this page used to have: go to the current one.
    if (loaded.slug !== slug) {
      await router.replace({name: 'public.page', params: {slug: loaded.slug}})
      return
    }

    page.value = loaded
  } catch (err) {
    if (slug === props.slug) error.value = isAxiosError(err) && err.response?.status === 404 ? 'not_found' : 'failed'
  } finally {
    if (slug === props.slug) isLoading.value = false
  }
}, {immediate: true})

const title = computed(() => page.value ? localized(page.value, 'title') : '')
const summary = computed(() => page.value ? localized(page.value, 'summary') : '')

const siteTitle = document.title
watch(title, (value) => {
  document.title = value ? `${value} - ${siteTitle}` : siteTitle
})
onUnmounted(() => {
  document.title = siteTitle
})
</script>

<template>
  <LoadingPlaceholder :is-loading="isLoading"/>

  <div v-if="error" class="text-center py-20 space-y-2">
    <h1 class="text-2xl font-black text-slate-800 dark:text-slate-100">
      {{ error === 'not_found' ? $t('errors.public_404.title') : $t('public_page.load_failed') }}
    </h1>
    <p v-if="error === 'not_found'" class="text-sm text-slate-500 dark:text-slate-400">
      {{ $t('errors.public_404.subtitle') }}
    </p>
  </div>

  <article v-else-if="page" class="space-y-10">
    <header class="max-w-3xl mx-auto">
      <h1 class="text-3xl md:text-4xl font-black text-haven-blue dark:text-white tracking-tight">{{ title }}</h1>
      <p v-if="summary" class="mt-3 text-base text-slate-500 dark:text-slate-400">{{ summary }}</p>
    </header>
    <PageBlocks :key="page.slug" :blocks="page.blocks"/>
  </article>
</template>
