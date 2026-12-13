<script setup lang="ts">
import type { ReviewResult } from '@ai-code-review/contracts'
import { ArrowDownToLine, ArrowUpFromLine, CircleCheck, Sigma } from '@lucide/vue'
import SeverityBadge from './SeverityBadge.vue'
import { Badge } from './ui/badge'
import { Card, CardContent, CardHeader } from './ui/card'

defineProps<{
  result: ReviewResult
}>()
</script>

<template>
  <Card class="overflow-hidden">
    <CardHeader class="border-b border-border/70 pb-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-xs font-bold tracking-[0.16em] text-primary uppercase">Review complete</p>
          <h2 class="mt-1 font-serif text-2xl font-semibold">Analysis</h2>
        </div>
        <div class="text-right">
          <p class="text-xs tracking-wide text-muted-foreground uppercase">Score</p>
          <p class="font-serif text-3xl font-semibold text-primary">
            {{ result.score }}<span class="text-base text-muted-foreground">/100</span>
          </p>
        </div>
      </div>
    </CardHeader>

    <CardContent class="space-y-7 pt-5 sm:pt-6">
      <section aria-labelledby="summary-heading">
        <h3
          id="summary-heading"
          class="mb-2 text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase"
        >
          Summary
        </h3>
        <p class="text-sm leading-6 text-foreground/90">{{ result.summary }}</p>
      </section>

      <section v-if="result.tokenUsage" aria-labelledby="tokens-heading">
        <div class="mb-3 flex items-center justify-between gap-3">
          <h3
            id="tokens-heading"
            class="text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase"
          >
            Token Usage
          </h3>
          <Badge variant="outline">Provider reported</Badge>
        </div>
        <dl class="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div class="rounded-lg border border-border/70 bg-muted/35 p-3">
            <dt class="flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground">
              <ArrowUpFromLine :size="13" aria-hidden="true" /> Input tokens:
            </dt>
            <dd class="mt-1 font-serif text-xl font-semibold tabular-nums">
              {{ result.tokenUsage.inputTokens.toLocaleString() }}
            </dd>
          </div>
          <div class="rounded-lg border border-border/70 bg-muted/35 p-3">
            <dt class="flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground">
              <ArrowDownToLine :size="13" aria-hidden="true" /> Output tokens:
            </dt>
            <dd class="mt-1 font-serif text-xl font-semibold tabular-nums">
              {{ result.tokenUsage.outputTokens.toLocaleString() }}
            </dd>
          </div>
          <div class="rounded-lg border border-primary/20 bg-primary/8 p-3">
            <dt class="flex items-center gap-1.5 text-[0.6875rem] text-primary/80">
              <Sigma :size="13" aria-hidden="true" /> Total tokens:
            </dt>
            <dd class="mt-1 font-serif text-xl font-semibold text-primary tabular-nums">
              {{ result.tokenUsage.totalTokens.toLocaleString() }}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="issues-heading">
        <div class="mb-3 flex items-center justify-between gap-3">
          <h3
            id="issues-heading"
            class="text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase"
          >
            Issues
          </h3>
          <Badge variant="secondary">{{ result.issues.length }}</Badge>
        </div>

        <ul v-if="result.issues.length !== 0" class="space-y-3">
          <li
            v-for="(issue, index) in result.issues"
            :key="`${issue.title}-${index}`"
            class="rounded-lg border border-border/80 bg-muted/25 p-4"
          >
            <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SeverityBadge :severity="issue.severity" />
              <span v-if="issue.lineNumber !== null" class="text-xs text-muted-foreground">
                Line Number: {{ issue.lineNumber }}
              </span>
            </div>
            <h4 class="font-serif text-lg font-semibold">{{ issue.title }}</h4>
            <p class="mt-2 text-sm leading-6 text-muted-foreground">{{ issue.explanation }}</p>
            <div class="mt-4 rounded-md border-l-2 border-primary bg-primary/6 px-3 py-2.5">
              <p class="text-[0.6875rem] font-bold tracking-[0.12em] text-primary uppercase">
                Suggested fix
              </p>
              <p class="mt-1 text-sm leading-6 text-foreground/90">{{ issue.suggestedFix }}</p>
            </div>
          </li>
        </ul>

        <div
          v-else
          class="flex items-start gap-3 rounded-lg border border-emerald-400/20 bg-emerald-400/7 p-4"
        >
          <CircleCheck :size="20" class="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
          <div>
            <h4 class="font-medium text-emerald-100">No issues to show!</h4>
            <p class="mt-1 text-sm text-emerald-100/65">
              The review did not identify any actionable problems in this sample.
            </p>
          </div>
        </div>
      </section>
    </CardContent>
  </Card>
</template>
