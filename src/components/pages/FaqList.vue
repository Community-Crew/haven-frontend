<script setup lang="ts">
import PageHtml from './PageHtml.vue'

defineProps<{
  questions: { id: number; question: string; answer: string }[];
  // While searching, the answers are what was searched for.
  open?: boolean;
}>()
</script>

<template>
  <div class="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10">
    <details v-for="question in questions" :key="question.id" :open="open" class="group">
      <summary class="flex items-center justify-between gap-4 px-5 md:px-7 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span class="font-semibold text-haven-blue dark:text-white">{{ question.question }}</span>
        <svg class="shrink-0 w-4 h-4 text-slate-500 dark:text-slate-400 group-open:rotate-180" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
      </summary>
      <PageHtml :html="question.answer" class="px-5 md:px-7 pb-6 md:pr-20 !text-slate-600 dark:!text-slate-300"/>
    </details>
  </div>
</template>
