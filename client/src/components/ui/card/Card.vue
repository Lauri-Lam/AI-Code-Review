<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

defineOptions({ name: 'UiCard' })

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    :class="
      cn(
        'rounded-xl border border-border/80 bg-card/90 text-card-foreground shadow-[0_24px_70px_-35px_rgba(0,0,0,0.9)] backdrop-blur',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
