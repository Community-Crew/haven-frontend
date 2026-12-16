<script setup lang="ts">
import type {RegistrationAnswers, RegistrationQuestion} from '@/types/agendaItem'

/**
 * The questions an activity asks on signing up. The model holds the
 * answers keyed by question id.
 */
defineProps<{ questions: RegistrationQuestion[]; errors?: Record<string, string[]> }>()
const answers = defineModel<RegistrationAnswers>({required: true})

const inputClass = 'w-full px-3 py-2 rounded-lg border border-haven-blue/20 dark:border-white/20 bg-white dark:bg-slate-900 text-base md:text-sm text-haven-blue dark:text-haven-white'
</script>

<template>
  <div class="space-y-3">
    <div v-for="question in questions" :key="question.id" class="space-y-1">
      <label v-if="question.type === 'boolean'" class="flex items-start gap-2 text-sm font-bold text-haven-blue dark:text-slate-100 cursor-pointer">
        <input type="checkbox" class="mt-1" :checked="answers[question.id] === true"
               @change="answers = {...answers, [question.id]: ($event.target as HTMLInputElement).checked}"/>
        <span>{{ question.label }}<span v-if="question.required" class="text-haven-red"> *</span></span>
      </label>

      <template v-else>
        <label :for="`q-${question.id}`" class="block text-xs font-black text-haven-blue dark:text-slate-100">
          {{ question.label }}<span v-if="question.required" class="text-haven-red"> *</span>
        </label>
        <select v-if="question.type === 'choice'" :id="`q-${question.id}`" :class="inputClass" :required="question.required"
                :value="answers[question.id] ?? ''"
                @change="answers = {...answers, [question.id]: ($event.target as HTMLSelectElement).value}">
          <option value="" disabled>{{ $t('activities.choose') }}</option>
          <option v-for="option in question.options" :key="option" :value="option">{{ option }}</option>
        </select>
        <textarea v-else-if="question.type === 'long'" :id="`q-${question.id}`" :class="inputClass" rows="3" maxlength="2000"
                  :required="question.required" :value="(answers[question.id] as string) ?? ''"
                  @input="answers = {...answers, [question.id]: ($event.target as HTMLTextAreaElement).value}"></textarea>
        <input v-else :id="`q-${question.id}`" type="text" :class="inputClass" maxlength="255" :required="question.required"
               :value="(answers[question.id] as string) ?? ''"
               @input="answers = {...answers, [question.id]: ($event.target as HTMLInputElement).value}"/>
      </template>

      <p v-if="errors?.[`answers.${question.id}`]" class="text-xs font-bold text-haven-red">
        {{ $t(question.type === 'boolean' ? 'activities.must_tick' : 'activities.answer_invalid') }}
      </p>
    </div>
  </div>
</template>
