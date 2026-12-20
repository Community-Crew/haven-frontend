<script setup lang="ts">
import {computed} from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import PageTitle from '@/components/utils/PageTitle.vue'
import WelcomeCard from '@/components/agenda/WelcomeCard.vue'
import ClassicAgenda from '@/components/agenda/ClassicAgenda.vue'
import AgendaTimeline from '@/components/agenda/AgendaTimeline.vue'
import {useProfileStore} from '@/stores/profile.ts'

// The home page. Which design is a per-account setting (Profile → Settings),
// so trying the new one doesn't change anything for anyone else.
const profileStore = useProfileStore()
const useNewDesign = computed(() => profileStore.preferences.agenda_design === 'new')
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <PageTitle :title="$t('agendas.title')" :sub-title="$t('agendas.subtitle')"/>
      <WelcomeCard/>
      <AgendaTimeline v-if="useNewDesign"/>
      <ClassicAgenda v-else/>
    </div>
  </AppLayout>
</template>
