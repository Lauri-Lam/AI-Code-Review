<script setup lang="ts">
import { CODING_LANGUAGES, type Language } from '@ai-code-review/contracts'
import { CodeXml } from '@lucide/vue'
import { SelectField } from './ui/select'

defineProps<{
  modelValue: Language | ''
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Language]
}>()

const handleValueChange = (value: string) => {
  emit('update:modelValue', value as Language)
}
</script>

<template>
  <div class="space-y-2">
    <label for="language" class="block text-xs font-semibold tracking-wide text-foreground/90">
      Language
    </label>
    <SelectField
      input-id="language"
      :model-value="modelValue"
      :options="CODING_LANGUAGES"
      placeholder="Select language"
      @update:model-value="handleValueChange"
    >
      <template #icon>
        <CodeXml :size="17" />
      </template>
    </SelectField>
  </div>
</template>
