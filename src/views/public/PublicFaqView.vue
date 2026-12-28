<script setup lang="ts">
import {computed, nextTick, onMounted, onUnmounted, ref, watch} from 'vue'
import {useRoute} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {faqService} from '@/services/faqService.ts'
import type {FaqCategory} from '@/types/faq.ts'
import {authState} from '@/services/keycloak.ts'
import {useFaqSearch} from '@/composables/useFaqSearch.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import FlowChart from '@/components/faq/FlowChart.vue'
import FaqList from '@/components/pages/FaqList.vue'

// The part of the FAQ everyone may read. Residents find all of it in the app.
const {t} = useI18n()
const route = useRoute()

const categories = ref<FaqCategory[]>([])
const isLoading = ref(true)
const loadFailed = ref(false)

const {search, visibleCategories} = useFaqSearch(categories)

onMounted(async () => {
  try {
    categories.value = await faqService.getFaq()
  } catch {
    loadFailed.value = true
  } finally {
    isLoading.value = false
  }

  // From a link to one category, like /faq?category=2.
  if (route.query.category) {
    await nextTick()
    document.getElementById(`faq-${route.query.category}`)?.scrollIntoView()
  }
})

const isSearching = computed(() => !!search.value.trim())

const siteTitle = document.title
watch(() => t('faq.title'), (title) => {
  document.title = `${title} - ${siteTitle}`
}, {immediate: true})
onUnmounted(() => {
  document.title = siteTitle
})
</script>

<template>
  <div class="max-w-5xl mx-auto py-6 md:py-10">
    <header class="grid gap-6 md:grid-cols-[1fr_20rem] md:items-end mb-12 md:mb-16">
      <h1 class="text-3xl md:text-4xl font-bold text-haven-blue dark:text-white">{{ $t('faq.title') }}</h1>
      <input
          v-model="search"
          type="search"
          :aria-label="$t('faq.search_placeholder')"
          :placeholder="$t('faq.search_short')"
          class="w-full rounded-md border border-slate-400 dark:border-white/30 bg-white dark:bg-transparent px-3 py-2 text-haven-blue dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-2 focus:outline-offset-1 focus:outline-haven-blue dark:focus:outline-haven-yellow"
      />
    </header>

    <LoadingPlaceholder :is-loading="isLoading"/>
    <p v-if="loadFailed" class="text-slate-700 dark:text-slate-300">{{ $t('faq.load_failed') }}</p>

    <div v-if="!isLoading && !loadFailed" class="space-y-12 md:space-y-16" aria-live="polite">
      <p v-if="!visibleCategories.length" class="text-slate-700 dark:text-slate-300">
        {{ isSearching ? $t('faq.no_results') : $t('faq.empty') }}
      </p>

      <section v-for="category in visibleCategories" :id="`faq-${category.id}`" :key="category.id" class="grid gap-4 md:grid-cols-[14rem_1fr] md:gap-10 scroll-mt-8">
        <h2 class="text-lg font-bold text-haven-blue dark:text-white md:pt-4">{{ category.title }}</h2>
        <div class="min-w-0">
          <FaqList v-if="category.questions.length" :key="String(isSearching)" :questions="category.questions" :open="isSearching"/>
          <details v-if="category.flowchart && !isSearching" class="mt-4 text-sm">
            <summary class="cursor-pointer text-slate-700 dark:text-slate-300 hover:underline underline-offset-4">{{ $t('faq.step_by_step') }}</summary>
            <div class="max-w-lg pt-6"><FlowChart :steps="category.flowchart"/></div>
          </details>
        </div>
      </section>
    </div>

    <p class="mt-14 md:mt-20 md:pl-66 text-slate-700 dark:text-slate-300">
      {{ $t('faq.residents_text') }}
      <router-link :to="{name: 'faq.index'}" class="font-semibold text-haven-blue dark:text-white underline underline-offset-4">{{ authState.isAuthenticated ? $t('faq.residents_open') : $t('faq.residents_login') }}</router-link>
    </p>
  </div>
</template>
