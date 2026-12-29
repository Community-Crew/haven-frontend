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
import {SITE_NAME, showApp} from '@/utils/prerendered.ts'

// The part of the FAQ everyone may read. Residents find all of it in the app.
const {t} = useI18n()
const route = useRoute()

const categories = ref<FaqCategory[]>([])
const isLoading = ref(true)
const loadFailed = ref(false)

const {search, activeCategory, visibleCategories, localized} = useFaqSearch(categories)

onMounted(async () => {
  try {
    categories.value = await faqService.getFaq()
    // One category at a time, from a link like /faq?category=2 if it exists.
    const linked = categories.value.find(category => String(category.id) === route.query.category)
    activeCategory.value = (linked ?? categories.value[0])?.id ?? null
  } catch {
    loadFailed.value = true
  } finally {
    isLoading.value = false
    nextTick(showApp)
  }
})

const isSearching = computed(() => !!search.value.trim())

watch(() => t('faq.title'), (title) => {
  document.title = `${title} - ${SITE_NAME}`
}, {immediate: true})
onUnmounted(() => {
  document.title = SITE_NAME
})
</script>

<template>
  <div class="space-y-10">
    <header class="rounded-2xl bg-haven-blue text-white px-6 py-10 md:px-12 md:py-14">
      <h1 class="haven-title text-4xl md:text-5xl text-haven-yellow">{{ $t('faq.title') }}</h1>
      <input
          v-model="search"
          type="search"
          :aria-label="$t('faq.search_placeholder')"
          :placeholder="$t('faq.search_placeholder')"
          class="mt-6 w-full max-w-xl rounded-lg bg-white px-4 py-3 text-haven-blue placeholder:text-slate-500 focus:outline-3 focus:outline-offset-2 focus:outline-haven-yellow"
      />
    </header>

    <LoadingPlaceholder :is-loading="isLoading"/>
    <p v-if="loadFailed" class="py-8 text-center text-slate-600 dark:text-slate-300">{{ $t('faq.load_failed') }}</p>

    <div v-if="!isLoading && !loadFailed" class="grid gap-8 lg:gap-12" :class="isSearching || categories.length < 2 ? 'max-w-3xl mx-auto' : 'lg:grid-cols-[17rem_1fr]'">
      <nav v-if="!isSearching && categories.length > 1" :aria-label="$t('faq.categories')" class="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:sticky lg:top-6 lg:self-start">
        <button
            v-for="category in categories"
            :key="category.id"
            type="button"
            :aria-pressed="activeCategory === category.id"
            class="shrink-0 rounded-lg px-4 py-2.5 text-left font-semibold cursor-pointer transition-colors"
            :class="activeCategory === category.id
              ? 'bg-haven-blue text-white dark:bg-haven-yellow dark:text-haven-blue'
              : 'bg-white dark:bg-slate-800 lg:bg-transparent lg:dark:bg-transparent text-haven-blue dark:text-white hover:bg-haven-blue/5 dark:hover:bg-white/5'"
            @click="activeCategory = category.id"
        >
          <span class="whitespace-nowrap lg:whitespace-normal">{{ localized(category, 'title') }}</span>
        </button>
      </nav>

      <div class="min-w-0 space-y-10" aria-live="polite">
        <p v-if="!visibleCategories.length" class="py-8 text-center text-slate-600 dark:text-slate-300">
          {{ isSearching ? $t('faq.no_results') : $t('faq.empty') }}
        </p>

        <section v-for="category in visibleCategories" :key="category.id" class="space-y-5">
          <h2 class="haven-title text-3xl text-haven-blue dark:text-white">{{ category.title }}</h2>
          <FaqList v-if="category.questions.length" :key="String(isSearching)" :questions="category.questions" :open="isSearching"/>
          <details v-if="category.flowchart && !isSearching" class="px-5 md:px-7">
            <summary class="font-semibold text-haven-blue dark:text-white cursor-pointer">{{ $t('faq.step_by_step') }}</summary>
            <div class="max-w-lg mx-auto pt-6"><FlowChart :steps="category.flowchart"/></div>
          </details>
        </section>
      </div>
    </div>

    <p class="border-t border-slate-200 dark:border-white/10 pt-6 text-slate-700 dark:text-slate-300">
      {{ $t('faq.residents_text') }}
      <router-link :to="{name: 'faq.index'}" class="font-semibold text-haven-blue dark:text-white underline underline-offset-4">{{ authState.isAuthenticated ? $t('faq.residents_open') : $t('faq.residents_login') }}</router-link>
    </p>
  </div>
</template>
