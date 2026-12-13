<script setup lang="ts">
import { Check, ChevronDown } from '@lucide/vue'
import {
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
  type AcceptableInputValue,
} from 'reka-ui'

defineOptions({ name: 'UiSelectField' })

const props = defineProps<{
  inputId: string
  modelValue: string
  options: readonly string[]
  placeholder: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const handleValueChange = (value: AcceptableInputValue) => {
  if (typeof value === 'string') {
    emit('update:modelValue', value)
  }
}
</script>

<template>
  <SelectRoot
    :model-value="props.modelValue === '' ? undefined : props.modelValue"
    @update:model-value="handleValueChange"
  >
    <SelectTrigger
      :id="props.inputId"
      class="group flex h-12 w-full cursor-pointer items-center rounded-xl border border-input bg-muted/35 text-sm font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] outline-none transition hover:border-primary/40 hover:bg-muted/55 focus:border-primary/60 focus:ring-2 focus:ring-ring/25 data-[placeholder]:text-muted-foreground"
    >
      <span
        class="flex min-w-0 flex-1 items-center gap-3 px-3.5 text-left group-focus:text-foreground"
      >
        <span
          class="shrink-0 text-muted-foreground transition-colors group-focus:text-primary"
          aria-hidden="true"
        >
          <slot name="icon" />
        </span>
        <SelectValue :placeholder="props.placeholder" class="truncate" />
      </span>
      <span
        class="flex h-8 w-10 shrink-0 items-center justify-center border-l border-border/80 text-muted-foreground transition-colors group-focus:text-primary"
      >
        <SelectIcon>
          <ChevronDown :size="16" aria-hidden="true" />
        </SelectIcon>
      </span>
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        position="popper"
        :side-offset="6"
        class="z-50 min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-xl border border-border/90 bg-card/98 p-1.5 text-card-foreground shadow-[0_22px_55px_-18px_rgba(0,0,0,0.95)] backdrop-blur-xl"
      >
        <SelectViewport>
          <SelectItem
            v-for="option in props.options"
            :key="option"
            :value="option"
            class="relative flex cursor-pointer items-center rounded-lg py-2.5 pr-9 pl-3 text-sm outline-none transition-colors select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[state=checked]:text-primary"
          >
            <SelectItemText>{{ option }}</SelectItemText>
            <SelectItemIndicator
              class="absolute right-3 inline-flex items-center justify-center text-primary"
            >
              <Check :size="15" :stroke-width="2.5" aria-hidden="true" />
            </SelectItemIndicator>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
