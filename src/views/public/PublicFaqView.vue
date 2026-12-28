<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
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
  <div class="space-y-10">
    <header class="relative overflow-hidden rounded-3xl bg-haven-blue text-white text-center px-6 py-14 md:py-20">
      <div class="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-haven-yellow/20" aria-hidden="true"/>
      <div class="absolute -bottom-28 -left-16 w-72 h-72 rounded-full bg-haven-light-blue/15" aria-hidden="true"/>

      <div class="relative max-w-2xl mx-auto">
        <h1 class="text-3xl md:text-5xl font-black tracking-tight">{{ $t('faq.title') }}</h1>
        <p class="mt-4 text-white/80">{{ $t('faq.public_subtitle') }}</p>
        <input
            v-model="search"
            type="search"
            :aria-label="$t('faq.search_placeholder')"
            :placeholder="$t('faq.search_placeholder')"
            class="mt-8 w-full rounded-2xl bg-white px-5 py-4 text-haven-blue placeholder:text-haven-blue/50 shadow-lg focus:outline-none focus:ring-4 focus:ring-haven-yellow/60"
        />
      </div>
    </header>

    <LoadingPlaceholder :is-loading="isLoading"/>
    <p v-if="loadFailed" class="py-8 text-center text-slate-600 dark:text-slate-300">{{ $t('faq.load_failed') }}</p>

    <div v-if="!isLoading && !loadFailed" class="grid gap-8 lg:gap-12" :class="isSearching || categories.length < 2 ? 'max-w-3xl mx-auto' : 'lg:grid-cols-[17rem_1fr]'">
      <nav v-if="!isSearching && categories.length > 1" :aria-label="$t('faq.categories')" class="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-col lg:overflow-visible lg:sticky lg:top-6 lg:self-start">
        <button
            v-for="category in categories"
            :key="category.id"
            type="button"
            :aria-pressed="activeCategory === category.id"
            class="shrink-0 flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold cursor-pointer transition-colors"
            :class="activeCategory === category.id
              ? 'bg-haven-blue text-white dark:bg-haven-yellow dark:text-haven-blue'
              : 'bg-white dark:bg-slate-800 lg:bg-transparent lg:dark:bg-transparent text-haven-blue dark:text-white hover:bg-haven-blue/5 dark:hover:bg-white/5'"
            @click="activeCategory = category.id"
        >
          <span v-if="category.icon" class="text-xl" aria-hidden="true">{{ category.icon }}</span>
          <span class="whitespace-nowrap lg:whitespace-normal">{{ localized(category, 'title') }}</span>
        </button>
      </nav>

      <div class="min-w-0 space-y-10" aria-live="polite">
        <p v-if="!visibleCategories.length" class="py-8 text-center text-slate-600 dark:text-slate-300">
          {{ isSearching ? $t('faq.no_results') : $t('faq.empty') }}
        </p>

        <section v-for="category in visibleCategories" :key="category.id" class="space-y-5">
          <h2 class="text-2xl font-black tracking-tight text-haven-blue dark:text-white">{{ category.title }}</h2>
          <FaqList v-if="category.questions.length" :key="String(isSearching)" :questions="category.questions" :open="isSearching"/>
          <details v-if="category.flowchart && !isSearching" class="rounded-3xl border border-slate-200/60 dark:border-white/10 px-5 md:px-7 py-5">
            <summary class="font-bold text-haven-blue dark:text-white cursor-pointer">{{ $t('faq.step_by_step') }}</summary>
            <div class="max-w-lg mx-auto pt-6"><FlowChart :steps="category.flowchart"/></div>
          </details>
        </section>
      </div>
    </div>

    <aside class="flex flex-col md:flex-row items-center justify-between gap-5 rounded-3xl bg-haven-yellow/20 px-6 md:px-10 py-8 text-center md:text-left">
      <div>
        <h2 class="text-lg font-black text-haven-blue dark:text-white">{{ $t('faq.residents_title') }}</h2>
        <p class="mt-1 text-sm text-slate-700 dark:text-slate-300">{{ $t('faq.residents_text') }}</p>
      </div>
      <router-link :to="{name: 'faq.index'}" class="shrink-0 rounded-xl bg-haven-blue text-white dark:bg-haven-yellow dark:text-haven-blue px-6 py-3 text-sm font-black hover:opacity-90 active:scale-[0.98] transition-all">
        {{ authState.isAuthenticated ? $t('faq.residents_open') : $t('public_layout.nav.resident_login') }}
      </router-link>
    </aside>
  </div>
</template>
