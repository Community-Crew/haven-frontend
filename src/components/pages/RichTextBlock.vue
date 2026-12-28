<script setup lang="ts">
import type {RichTextBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageHtml from './PageHtml.vue'

defineProps<{ block: RichTextBlock }>()

const localized = useLocalized()
</script>

<template>
  <PageHtml :html="localized(block, 'content')" class="max-w-3xl mx-auto"/>
</template>
