<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import AppLayout from "@/layouts/AppLayout.vue";
import PublicLayout from "@/layouts/PublicLayout.vue";
import DashboardNotFound from "@/views/utils/DashboardNotFound.vue";
import PublicNotFound from "@/views/utils/PublicNotFound.vue";

const route = useRoute();

const isDashboardPath = computed(() => {
  return route.path.startsWith("/dashboard");
});
</script>

<template>
  <AppLayout v-if="isDashboardPath">
    <DashboardNotFound />
  </AppLayout>

  <PublicLayout v-else>
    <PublicNotFound />
  </PublicLayout>
</template>