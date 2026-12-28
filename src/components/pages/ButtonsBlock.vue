<script setup lang="ts">
import type {ButtonsBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageLink from './PageLink.vue'

defineProps<{ block: ButtonsBlock }>()

const localized = useLocalized()
</script>

<template>
  <div class="flex flex-wrap justify-center gap-3">
    <PageLink
        v-for="(item, index) in block.items"
        :key="index"
        :url="item.url"
        class="px-6 py-3 rounded-xl text-sm font-black border-2 border-haven-blue dark:border-haven-yellow active:scale-[0.98] transition-all"
        :class="item.style === 'primary'
          ? 'bg-haven-blue text-white dark:bg-haven-yellow dark:text-haven-blue hover:opacity-90'
          : 'text-haven-blue dark:text-haven-yellow hover:bg-haven-blue/5 dark:hover:bg-white/5'"
    >
      {{ localized(item, 'label') }}
    </PageLink>
  </div>
</template>
