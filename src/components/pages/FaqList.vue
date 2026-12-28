<script setup lang="ts">
import PageHtml from './PageHtml.vue'

defineProps<{
  questions: { id: number; question: string; answer: string }[];
  // While searching, the answers are what was searched for.
  open?: boolean;
}>()
</script>

<template>
  <div class="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 shadow-sm divide-y divide-slate-100 dark:divide-white/10">
    <details v-for="question in questions" :key="question.id" :open="open" class="group">
      <summary class="flex items-center justify-between gap-4 px-5 md:px-7 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span class="font-bold text-haven-blue dark:text-white">{{ question.question }}</span>
        <span class="grid place-items-center shrink-0 w-8 h-8 rounded-full bg-haven-yellow/25 text-haven-blue dark:text-haven-yellow text-lg leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
      </summary>
      <PageHtml :html="question.answer" class="px-5 md:px-7 pb-6 md:pr-20 !text-slate-600 dark:!text-slate-300"/>
    </details>
  </div>
</template>
