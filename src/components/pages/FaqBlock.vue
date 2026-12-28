<script setup lang="ts">
import type {FaqBlock} from '@/types/publicPage.ts'
import type {FaqQuestion} from '@/types/faq.ts'
import {faqService} from '@/services/faqService.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import {useLiveBlock} from '@/composables/useLiveBlock.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import BlockTitle from './BlockTitle.vue'
import PageHtml from './PageHtml.vue'

const props = defineProps<{ block: FaqBlock }>()

const localized = useLocalized()

const {items: questions, isLoading} = useLiveBlock<FaqQuestion>(async () =>
    (await faqService.getFaq())
        .filter(category => props.block.category_id === null || category.id === props.block.category_id)
        .flatMap(category => category.questions))
</script>

<template>
  <section v-if="isLoading || questions.length" class="max-w-3xl mx-auto">
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <div class="space-y-3">
      <details v-for="question in questions" :key="question.id" class="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 shadow-sm">
        <summary class="px-5 py-4 text-sm font-bold text-haven-blue dark:text-white cursor-pointer">{{ localized(question, 'question') }}</summary>
        <PageHtml :html="localized(question, 'answer')" class="px-5 pb-4"/>
      </details>
    </div>
  </section>
</template>
