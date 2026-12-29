<script setup lang="ts">
import {nextTick, ref, watch} from 'vue'
import {useRouter} from 'vue-router'
import {isAxiosError} from 'axios'
import {publicPageService} from '@/services/publicPageService.ts'
import type {PublicPage} from '@/types/publicPage.ts'
import LoadingPlaceholder from '@/components/utils/LoadingPlaceholder.vue'
import PageArticle from '@/components/pages/PageArticle.vue'
import {showApp} from '@/utils/prerendered.ts'

const props = defineProps<{ slug: string }>()

const router = useRouter()

const page = ref<PublicPage | null>(null)
const isLoading = ref(true)
const error = ref<'not_found' | 'failed' | null>(null)

// The same component instance stays mounted when going from one page to
// another, so this follows the slug rather than loading once.
watch(() => props.slug, async (slug) => {
  page.value = null
  error.value = null
  isLoading.value = true

  try {
    const loaded = await publicPageService.getPage(slug)
    if (slug !== props.slug) return

    // An address this page used to have: go to the current one.
    if (loaded.slug !== slug) {
      await router.replace({name: 'public.page', params: {slug: loaded.slug}})
      return
    }

    page.value = loaded
  } catch (err) {
    if (slug === props.slug) error.value = isAxiosError(err) && err.response?.status === 404 ? 'not_found' : 'failed'
  } finally {
    if (slug === props.slug) {
      isLoading.value = false
      nextTick(showApp)
    }
  }
}, {immediate: true})
</script>

<template>
  <LoadingPlaceholder :is-loading="isLoading"/>

  <div v-if="error" class="text-center py-20 space-y-2">
    <h1 class="text-2xl font-black text-slate-800 dark:text-slate-100">
      {{ error === 'not_found' ? $t('errors.public_404.title') : $t('public_page.load_failed') }}
    </h1>
    <p v-if="error === 'not_found'" class="text-sm text-slate-500 dark:text-slate-400">
      {{ $t('errors.public_404.subtitle') }}
    </p>
  </div>

  <PageArticle v-else-if="page" :key="page.slug" :page="page"/>
</template>
