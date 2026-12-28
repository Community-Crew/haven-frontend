<script setup lang="ts">
import {useRouter} from 'vue-router'
import {openLink} from '@/utils/openLink.ts'
import PrivacyPolicyContent from '@/components/utils/PrivacyPolicyContent.vue'

defineProps<{ html: string }>()

const router = useRouter()

// Links go through openLink(), so a path on this site doesn't reload the app.
const onClick = (event: MouseEvent) => {
  const href = (event.target as HTMLElement).closest('a')?.getAttribute('href')
  if (!href || href.startsWith('#') || event.ctrlKey || event.metaKey || event.shiftKey) return

  event.preventDefault()
  openLink(href, router)
}
</script>

<template>
  <PrivacyPolicyContent
      :html="html"
      class="!text-base [&_h2]:!text-3xl [&_h2]:!font-normal [&_h2]:![font-family:var(--font-haven-title)] [&_h2]:!normal-case [&_h2]:!tracking-normal [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-2xl [&_img]:my-6"
      @click="onClick"
  />
</template>
