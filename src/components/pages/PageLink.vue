<script setup lang="ts">
import {useRouter} from 'vue-router'
import {openLink} from '@/utils/openLink.ts'

// A real link (so it can be copied or opened in a new tab), which stays
// inside the app for a path on this site.
const props = defineProps<{ url: string }>()

const router = useRouter()

const onClick = (event: MouseEvent) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return

  event.preventDefault()
  openLink(props.url, router)
}
</script>

<template>
  <a :href="url" @click="onClick"><slot/></a>
</template>
