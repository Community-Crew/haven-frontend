<script setup lang="ts">
import CalendarLinkCard from '@/components/user/CalendarLinkCard.vue'
import DiscordCard from '@/components/user/DiscordCard.vue'

// Everything that connects Haven to another app, in one card: the personal
// calendar link and Discord (which hides itself when not available).
</script>

<template>
  <div class="bg-white/40 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-white/60 dark:bg-white/5">
      <h3 class="font-black text-sm text-haven-blue dark:text-haven-white tracking-wide uppercase">
        {{ $t('profile.connections_title') }}
      </h3>
    </div>

    <div class="divide-y divide-gray-100 dark:divide-white/10">
      <CalendarLinkCard/>
      <DiscordCard/>
    </div>
  </div>
</template>
