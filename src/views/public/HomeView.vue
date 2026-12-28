<script setup lang="ts">
import {usePublicSite} from '@/composables/usePublicSite.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import PublicPageView from './PublicPageView.vue'
import WipView from './WipView.vue'

// The page chosen as home page in the admin. Until there is one, the
// "in development" page.
const {site, isLoaded} = usePublicSite()
</script>

<template>
  <LoadingPlaceholder v-if="!isLoaded" :is-loading="true"/>
  <PublicPageView v-else-if="site.home" :slug="site.home"/>
  <WipView v-else/>
</template>
