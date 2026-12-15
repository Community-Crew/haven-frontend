<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import type {CountryCode} from 'libphonenumber-js'
import {countryOptions, dialCode, isValidPhone, joinPhone, splitPhone} from '@/utils/phone'

/**
 * Phone number with a country picker, so internationals don't have to know
 * to type +49. The model is what the API gets (E.164 when it parses).
 */
const phone = defineModel<string>({default: ''})

const props = defineProps<{
  id: string
  inputClass: string
  disabled?: boolean
  required?: boolean
}>()

const {locale} = useI18n()
const countries = computed(() => countryOptions(locale.value))

const country = ref<CountryCode>('NL')
const national = ref('')
const touched = ref(false)

const selected = computed(() => countries.value.find(option => option.code === country.value))

// Only re-split when the number changed from outside (e.g. the profile
// loaded), not on every keystroke - that would reformat while typing.
watch(phone, (value) => {
  if (value === joinPhone(country.value, national.value)) return
  ({country: country.value, national: national.value} = splitPhone(value))
}, {immediate: true})

watch([country, national], () => {
  // Typed or pasted with its own country code: move the picker along.
  if (national.value.trim().startsWith('+')) {
    const split = splitPhone(national.value)
    if (split.country && split.national !== national.value) {
      country.value = split.country
      national.value = split.national
    }
  }
  phone.value = joinPhone(country.value, national.value)
})

const showInvalid = computed(() => touched.value && !!national.value.trim() && !isValidPhone(phone.value))
</script>

<template>
  <div class="space-y-1">
    <div class="flex gap-2">
      <!-- The native select sits invisibly on top, so phones get their own picker. -->
      <div class="relative shrink-0" :class="inputClass" style="width: auto">
        <span class="flex items-center gap-1 h-full whitespace-nowrap pointer-events-none" aria-hidden="true">
          {{ selected?.flag }} {{ dialCode(country) }}
          <svg class="w-3 h-3 opacity-60" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd"/></svg>
        </span>
        <select
            v-model="country"
            :id="`${id}-country`"
            :aria-label="$t('profile.contact.phone_country')"
            :disabled="props.disabled"
            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        >
          <option v-for="option in countries" :key="option.code" :value="option.code">
            {{ option.flag }} {{ option.name }} ({{ option.dial }})
          </option>
        </select>
      </div>
      <input
          :id="id"
          v-model="national"
          type="tel"
          autocomplete="tel"
          :required="props.required"
          :disabled="props.disabled"
          :placeholder="country === 'NL' ? '06 12345678' : ''"
          :class="inputClass"
          class="min-w-0 flex-1"
          @blur="touched = true"
      />
    </div>
    <p v-if="showInvalid" class="text-xs font-bold text-haven-red">{{ $t('profile.contact.invalid_phone') }}</p>
  </div>
</template>
