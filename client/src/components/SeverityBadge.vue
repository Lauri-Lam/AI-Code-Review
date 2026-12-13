<script setup lang="ts">
import type { IssueSeverity } from '@ai-code-review/contracts'
import { Badge, type BadgeVariant } from './ui/badge'

const props = defineProps<{
  severity: IssueSeverity
}>()

const variants: Record<IssueSeverity, BadgeVariant> = {
  low: 'low',
  medium: 'medium',
  high: 'high',
  critical: 'critical',
}
</script>

<template>
  <Badge :variant="variants[props.severity]" :data-severity="props.severity">
    {{ props.severity }}
  </Badge>
</template>
