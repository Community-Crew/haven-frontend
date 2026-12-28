<script setup lang="ts">
import {useLocalized} from '@/composables/useLocalized.ts'

defineProps<{ block: object }>()

const localized = useLocalized()
</script>

<template>
  <h2 v-if="localized(block, 'title')" class="mb-5 haven-title text-3xl text-haven-blue dark:text-white">
    {{ localized(block, 'title') }}
  </h2>
</template>
