<script setup lang="ts">
import { REVIEW_TYPES, type ReviewType } from '@ai-code-review/contracts'
import { ListFilter } from '@lucide/vue'
import { SelectField } from './ui/select'

defineProps<{
  modelValue: ReviewType | ''
}>()

const emit = defineEmits<{
  'update:modelValue': [value: ReviewType]
}>()

const handleValueChange = (value: string) => {
  emit('update:modelValue', value as ReviewType)
}
</script>

<template>
  <div class="space-y-2">
    <label for="type" class="block text-xs font-semibold tracking-wide text-foreground/90">
      Review focus
    </label>
    <SelectField
      input-id="type"
      :model-value="modelValue"
      :options="REVIEW_TYPES"
      placeholder="Select focus"
      @update:model-value="handleValueChange"
    >
      <template #icon>
        <ListFilter :size="17" />
      </template>
    </SelectField>
  </div>
</template>
