<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

defineOptions({ name: 'UiAlert' })

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    :class="
      cn(
        'relative grid grid-cols-[auto_1fr] items-start gap-x-3 rounded-lg border border-rose-400/30 bg-rose-400/8 px-4 py-3 text-sm text-rose-100',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
