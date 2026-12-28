<script setup lang="ts">
import {onMounted, ref} from 'vue'
import {useRoute} from 'vue-router'
import {publicPageService} from '@/services/publicPageService.ts'
import type {PublicPage} from '@/types/publicPage.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import PageArticle from '@/components/pages/PageArticle.vue'

// Opened from the admin, with a signature in the address that the API checks.
const props = defineProps<{ id: string }>()

const route = useRoute()

const page = ref<PublicPage | null>(null)
const isLoading = ref(true)

onMounted(async () => {
  try {
    page.value = await publicPageService.getPreview(props.id, {
      expires: String(route.query.expires ?? ''),
      signature: String(route.query.signature ?? ''),
    })
  } catch (error) {
    console.error('Could not load the preview:', error)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <LoadingPlaceholder :is-loading="isLoading"/>

  <template v-if="!isLoading">
    <p class="mb-8 rounded-xl border border-haven-yellow bg-haven-yellow/20 px-4 py-3 text-center text-sm font-bold text-haven-blue dark:text-white">
      {{ page ? $t('public_page.preview') : $t('public_page.preview_failed') }}
    </p>
    <PageArticle v-if="page" :page="page"/>
  </template>
</template>
