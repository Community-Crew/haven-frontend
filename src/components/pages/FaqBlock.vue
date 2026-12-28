<script setup lang="ts">
import {computed} from 'vue'
import type {FaqBlock} from '@/types/publicPage.ts'
import type {FaqQuestion} from '@/types/faq.ts'
import {faqService} from '@/services/faqService.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import {useLiveBlock} from '@/composables/useLiveBlock.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import BlockTitle from './BlockTitle.vue'
import FaqList from './FaqList.vue'

const props = defineProps<{ block: FaqBlock }>()

const localized = useLocalized()

const {items, isLoading} = useLiveBlock<FaqQuestion>(async () =>
    (await faqService.getFaq())
        .filter(category => props.block.category_id === null || category.id === props.block.category_id)
        .flatMap(category => category.questions)
        .slice(0, props.block.limit))

const questions = computed(() => items.value.map(question => ({
  id: question.id,
  question: localized(question, 'question'),
  answer: localized(question, 'answer'),
})))
</script>

<template>
  <section v-if="isLoading || questions.length" class="max-w-3xl mx-auto">
    <BlockTitle :block="block"/>
    <LoadingPlaceholder :is-loading="isLoading"/>
    <template v-if="questions.length">
      <FaqList :questions="questions"/>
      <router-link
          :to="{name: 'public.faq', query: block.category_id === null ? {} : {category: block.category_id}}"
          class="inline-block mt-5 text-sm font-black text-haven-blue dark:text-haven-yellow underline underline-offset-4"
      >
        {{ $t('faq.show_all') }}
      </router-link>
    </template>
  </section>
</template>
