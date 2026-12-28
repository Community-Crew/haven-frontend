<script setup lang="ts">
import type {MenuItem} from '@/types/publicPage.ts'
import {useLocalized} from '@/composables/useLocalized.ts'
import PageLink from './PageLink.vue'
import {useRoute} from 'vue-router'
import {ref, watch} from 'vue'

defineProps<{ items: MenuItem[] }>()

const localized = useLocalized()
const route = useRoute()

const openIndex = ref<number | null>(null)
watch(() => route.fullPath, () => openIndex.value = null)

const isActive = (item: MenuItem): boolean => item.url === route.path || item.children.some(isActive)

const itemClass = (item: MenuItem) => [
  'px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer',
  isActive(item)
      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/50 dark:hover:bg-white/5',
]
</script>

<template>
  <template v-for="(item, index) in items" :key="index">
    <PageLink v-if="!item.children.length" :url="item.url!" :class="itemClass(item)">{{ localized(item, 'label') }}</PageLink>

    <div v-else class="relative" @focusout="event => !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node) && (openIndex = null)" @keydown.esc="openIndex = null">
      <button
          type="button"
          :aria-expanded="openIndex === index"
          :class="itemClass(item)"
          @click="openIndex = openIndex === index ? null : index"
      >
        {{ localized(item, 'label') }} <span aria-hidden="true">▾</span>
      </button>
      <div v-if="openIndex === index" class="absolute left-0 top-full mt-2 min-w-48 p-2 flex flex-col gap-1 bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 rounded-2xl shadow-xl">
        <!-- The item's own page, which its button can't lead to. -->
        <PageLink v-if="item.url" :url="item.url" :class="itemClass({...item, children: []})">{{ localized(item, 'label') }}</PageLink>
        <PageLink v-for="(child, childIndex) in item.children" :key="childIndex" :url="child.url!" :class="itemClass(child)">{{ localized(child, 'label') }}</PageLink>
      </div>
    </div>
  </template>
</template>
