<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {announcementService, type Announcement} from '@/services/announcementService.ts'
import {dismiss, isDismissed} from '@/utils/dismissedAnnouncements.ts'

// The board's announcements above the agenda (admin → Agenda →
// Announcements). Each can be closed; an edit brings it back.
const announcements = ref<Announcement[]>([])
const closed = ref(new Set<string>())

const keyOf = (a: Announcement) => `${a.id}:${a.version ?? 0}`
const shown = computed(() => announcements.value.filter((a) => !closed.value.has(keyOf(a)) && !isDismissed(a)))

onMounted(async () => {
  try {
    announcements.value = await announcementService.getCurrent()
  } catch {
    // An announcement is a nice-to-have: the agenda shows without it.
  }
})

const close = (announcement: Announcement) => {
  dismiss(announcement, announcements.value)
  closed.value = new Set([...closed.value, keyOf(announcement)])
}
</script>

<template>
  <div v-if="shown.length" class="space-y-3">
    <section
        v-for="announcement in shown"
        :key="keyOf(announcement)"
        class="relative rounded-2xl bg-haven-yellow text-haven-blue px-5 py-4 pr-14 shadow-sm"
        role="status"
    >
      <h2 class="font-black text-sm md:text-base">📣 {{ announcement.title }}</h2>
      <p v-if="announcement.body" class="mt-1 text-xs md:text-sm font-medium whitespace-pre-line">{{ announcement.body }}</p>
      <button
          type="button"
          @click="close(announcement)"
          :aria-label="$t('agendas.announcement_close')"
          class="absolute top-2 right-2 size-11 grid place-items-center rounded-xl hover:bg-haven-blue/10 focus-visible:outline-2 focus-visible:outline-haven-blue"
      >
        <span aria-hidden="true" class="text-lg leading-none">✕</span>
      </button>
    </section>
  </div>
</template>
