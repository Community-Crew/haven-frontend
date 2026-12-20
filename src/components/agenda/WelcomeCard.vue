<script setup lang="ts">
import {ref} from 'vue'

// The old home page's welcome, now that the agenda is home. Closing it is
// remembered on this device only: it's a nicety, not a setting.
const STORAGE_KEY = 'haven.welcome-dismissed'

const readDismissed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const dismissed = ref(readDismissed())

const dismiss = () => {
  dismissed.value = true
  try {
    localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // Private mode or blocked storage: it just comes back next time.
  }
}
</script>

<template>
  <div v-if="!dismissed" class="relative rounded-2xl bg-haven-light-blue/40 dark:bg-white/5 border border-haven-blue/10 dark:border-white/10 p-5 pr-12">
    <p class="text-sm font-black text-haven-blue dark:text-haven-white mb-1">{{ $t('home.title') }}</p>
    <p class="text-xs text-haven-blue/80 dark:text-haven-white/70 whitespace-pre-line leading-relaxed">{{ $t('home.subtitle') }}</p>
    <button
        type="button"
        @click="dismiss"
        :aria-label="$t('home.dismiss')"
        :title="$t('home.dismiss')"
        class="absolute top-3 right-3 h-8 w-8 rounded-full text-haven-blue/60 hover:bg-haven-blue/10 dark:text-white/60 dark:hover:bg-white/10 cursor-pointer text-lg leading-none"
    >×</button>
  </div>
</template>
