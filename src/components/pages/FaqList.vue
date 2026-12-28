<script setup lang="ts">
import PageHtml from './PageHtml.vue'

defineProps<{
  questions: { id: number; question: string; answer: string }[];
  // While searching, the answers are what was searched for.
  open?: boolean;
}>()
</script>

<template>
  <div class="border-t border-slate-300 dark:border-white/20">
    <details v-for="question in questions" :key="question.id" :open="open" class="group border-b border-slate-300 dark:border-white/20">
      <summary class="flex items-baseline justify-between gap-6 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-haven-blue dark:text-white hover:underline underline-offset-4">
        <span class="font-semibold">{{ question.question }}</span>
        <span class="shrink-0 w-3 text-center group-open:hidden" aria-hidden="true">+</span>
        <span class="shrink-0 w-3 text-center hidden group-open:inline" aria-hidden="true">−</span>
      </summary>
      <PageHtml :html="question.answer" class="pb-6 pr-9 max-w-[65ch]"/>
    </details>
  </div>
</template>
