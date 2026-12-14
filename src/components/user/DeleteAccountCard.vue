<script setup lang="ts">
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {useProfileStore} from '@/stores/profile'
import {logout} from '@/services/keycloak'

// Lets someone delete their own account (also required by Apple for apps
// with sign-up). The backend closes it now and removes the data after 30
// days, which the board can still undo when they reply to the mail.

const {t, locale} = useI18n()
const profileStore = useProfileStore()

const confirming = ref(false)
const understood = ref(false)
const busy = ref(false)
const failed = ref(false)
// Already closed with a removal date - e.g. after a reload - shows that
// instead of offering to delete again.
const deletedOn = ref<string | null>(
  profileStore.isFormerResident && !profileStore.profile?.membership ? profileStore.profile?.anonymizes_at ?? null : null,
)

const doneText = computed(() => deletedOn.value
  ? t('profile.delete_account.done', {
    date: new Date(deletedOn.value).toLocaleDateString(locale.value, {year: 'numeric', month: 'long', day: 'numeric'}),
  })
  : '')

function cancel() {
  confirming.value = false
  understood.value = false
  failed.value = false
}

async function deleteAccount() {
  if (!understood.value || busy.value) return

  busy.value = true
  failed.value = false
  try {
    await profileStore.deleteAccount()
    deletedOn.value = profileStore.profile?.anonymizes_at ?? new Date().toISOString()
  } catch (error) {
    console.error('Could not delete account:', error)
    failed.value = true
  } finally {
    busy.value = false
  }
}

async function handleLogout() {
  try {
    await logout()
  } catch (error) {
    console.error('Logout operation failed:', error)
  }
}
</script>

<template>
  <div class="bg-white/40 dark:bg-slate-800 rounded-2xl border border-red-200 dark:border-haven-red/40 shadow-sm overflow-hidden">
    <div class="px-6 py-4 border-b border-red-100 dark:border-haven-red/30 bg-white/60 dark:bg-white/5">
      <h3 class="font-black text-sm text-red-700 dark:text-haven-pink tracking-wide uppercase">
        {{ $t('profile.delete_account.title') }}
      </h3>
    </div>

    <div class="px-6 py-4 space-y-4 text-xs md:text-sm">
      <template v-if="deletedOn">
        <p class="font-semibold text-haven-blue dark:text-haven-white" role="status">{{ doneText }}</p>
        <button
            type="button"
            @click="handleLogout"
            class="w-full min-h-11 px-4 rounded-xl bg-haven-blue text-white text-xs font-black dark:bg-haven-yellow dark:text-haven-blue cursor-pointer"
        >
          {{ $t('general.logout') }}
        </button>
      </template>

      <template v-else>
        <p class="text-haven-blue/70 dark:text-white/70 font-medium">
          {{ $t('profile.delete_account.description') }}
        </p>

        <button
            v-if="!confirming"
            type="button"
            @click="confirming = true"
            class="w-full min-h-11 px-4 rounded-xl border border-red-200 text-xs font-black text-red-700 hover:bg-red-50 active:bg-red-100 dark:border-haven-red/40 dark:text-haven-pink dark:hover:bg-haven-red/10 dark:active:bg-haven-red/20 transition-colors cursor-pointer"
        >
          {{ $t('profile.delete_account.start') }}
        </button>

        <div v-else class="space-y-3">
          <label class="flex items-start gap-3 font-semibold text-haven-blue dark:text-haven-white cursor-pointer">
            <input v-model="understood" type="checkbox" class="mt-0.5 h-4 w-4 shrink-0 accent-red-700"/>
            <span>{{ $t('profile.delete_account.confirm_check') }}</span>
          </label>

          <p v-if="failed" class="font-bold text-haven-red" role="alert">
            {{ $t('profile.delete_account.failed') }}
          </p>

          <div class="flex flex-col sm:flex-row gap-2">
            <button
                type="button"
                @click="deleteAccount"
                :disabled="!understood || busy"
                class="flex-1 min-h-11 px-4 rounded-xl bg-red-700 text-white text-xs font-black disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {{ $t('profile.delete_account.confirm') }}
            </button>
            <button
                type="button"
                @click="cancel"
                :disabled="busy"
                class="flex-1 min-h-11 px-4 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-black text-haven-blue dark:text-haven-white cursor-pointer"
            >
              {{ $t('profile.delete_account.cancel') }}
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
