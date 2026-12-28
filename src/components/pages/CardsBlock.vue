<script setup lang="ts">
import type {CardsBlock} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import BlockTitle from './BlockTitle.vue'
import PageLink from './PageLink.vue'

defineProps<{ block: CardsBlock }>()

const localized = useLocalized()
</script>

<template>
  <section>
    <BlockTitle :block="block"/>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      <component
          :is="item.url ? PageLink : 'div'"
          v-for="(item, index) in block.items"
          :key="index"
          :url="item.url ?? undefined"
          class="flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 shadow-sm"
          :class="item.url ? 'hover:-translate-y-0.5 hover:shadow-md transition-all' : ''"
      >
        <img v-if="item.image_url" :src="item.image_url" alt="" loading="lazy" class="w-full aspect-[3/2] object-cover"/>
        <div class="p-5">
          <span v-if="item.icon" class="block text-2xl mb-2" aria-hidden="true">{{ item.icon }}</span>
          <h3 class="font-black text-haven-blue dark:text-white">{{ localized(item, 'title') }}</h3>
          <p v-if="localized(item, 'text')" class="mt-1 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{{ localized(item, 'text') }}</p>
        </div>
      </component>
    </div>
  </section>
</template>
