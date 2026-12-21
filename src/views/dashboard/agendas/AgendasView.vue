<script setup lang="ts">
import {computed} from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import PageTitle from '@/components/utils/PageTitle.vue'
import ClassicAgenda from '@/components/agenda/ClassicAgenda.vue'
import AgendaTimeline from '@/components/agenda/AgendaTimeline.vue'
import AnnouncementBanner from '@/components/agenda/AnnouncementBanner.vue'
import {useProfileStore} from '@/stores/profile.ts'

// The home page. The new design is the default; the classic one stays a
// per-account choice (Profile → Settings).
const profileStore = useProfileStore()
const useNewDesign = computed(() => profileStore.preferences.agenda_design !== 'classic')
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <PageTitle :title="$t('agendas.title')" :sub-title="$t('agendas.subtitle')"/>
      <AnnouncementBanner/>
      <AgendaTimeline v-if="useNewDesign"/>
      <ClassicAgenda v-else/>
    </div>
  </AppLayout>
</template>
