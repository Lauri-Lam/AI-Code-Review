<script setup lang="ts">
import {
  MAX_CODE_LENGTH,
  reviewResultSchema,
  type ReviewRequest,
  type ReviewResult,
  type Language,
  type ReviewType,
} from '@ai-code-review/contracts'
import {
  ArrowRight,
  Braces,
  ExternalLink,
  LoaderCircle,
  ShieldCheck,
  ShieldX,
  Sparkles,
} from '@lucide/vue'
import { computed, ref } from 'vue'
import CodeInput from './components/CodeInput.vue'
import LangSelector from './components/LangSelector.vue'
import TypeSelector from './components/TypeSelector.vue'
import ReviewResults from './components/ReviewResults.vue'
import { Alert } from './components/ui/alert'
import { Badge } from './components/ui/badge'
import { Button } from './components/ui/button'
import { Card, CardContent, CardHeader } from './components/ui/card'
import { API_URL } from './config'

const code = ref('')
const language = ref<Language | ''>('')
const reviewType = ref<ReviewType | ''>('')

const errorMessage = ref('')
const isLoading = ref(false)

const reviewResult = ref<ReviewResult | null>(null)
const formattedCodeLength = computed(() => code.value.length.toLocaleString('en-US'))
const formattedCodeLimit = MAX_CODE_LENGTH.toLocaleString('en-US')

const parseResponseBody = async (response: Response): Promise<unknown> => {
  const responseText = await response.text()

  if (responseText === '') {
    return undefined
  }

  try {
    return JSON.parse(responseText)
  } catch {
    return undefined
  }
}

const getServerErrorMessage = (body: unknown, status: number): string => {
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'string'
  ) {
    return body.error
  }

  return `Request failed with status ${status}.`
}

const handleSendReview = async () => {
  try {
    reviewResult.value = null
    errorMessage.value = ''

    if (code.value.trim() === '' || language.value === '' || reviewType.value === '') {
      errorMessage.value = 'All fields must have values!'
      return
    }

    if (code.value.length > MAX_CODE_LENGTH) {
      errorMessage.value = `Code must be ${formattedCodeLimit} characters or fewer.`
      return
    }

    const reviewRequest: ReviewRequest = {
      code: code.value,
      language: language.value,
      reviewType: reviewType.value,
    }

    isLoading.value = true

    const response = await fetch(`${API_URL}/api/reviews`, {
      method: 'POST',
      headers: {
        'Content-type': 'application/json',
      },
      body: JSON.stringify(reviewRequest),
    })

    const body = await parseResponseBody(response)

    if (!response.ok) {
      errorMessage.value = getServerErrorMessage(body, response.status)
      return
    }

    const parsedResult = reviewResultSchema.safeParse(body)

    if (!parsedResult.success) {
      throw new Error('Review response did not match the expected contract.')
    }

    reviewResult.value = parsedResult.data
  } catch (error) {
    console.error('Could not complete the review request.', error)
    errorMessage.value = 'Could not complete the review request.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen">
    <header class="border-b border-border/70 bg-background/70 backdrop-blur-xl">
      <div
        class="mx-auto flex max-w-[100rem] items-center justify-between px-4 py-4 sm:px-6 lg:px-10"
      >
        <a href="#main-content" class="group flex items-center gap-3" aria-label="Inspect home">
          <span
            class="grid size-9 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary transition-colors group-hover:bg-primary/15"
          >
            <Braces :size="19" aria-hidden="true" />
          </span>
          <span class="font-serif text-xl font-semibold tracking-tight">Inspect</span>
        </a>

        <div class="flex items-center gap-2 sm:gap-4">
          <Badge variant="outline" class="hidden gap-2 sm:inline-flex">
            <span class="size-1.5 rounded-full bg-emerald-400" aria-hidden="true"></span>
            Dahl powered
          </Badge>
          <a
            href="https://github.com/Lauri-Lam/AI-Code-Review"
            target="_blank"
            rel="noreferrer"
            class="inline-flex h-8 items-center justify-center gap-2 rounded-md px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ExternalLink :size="16" aria-hidden="true" />
            <span class="hidden sm:inline">View source</span>
          </a>
        </div>
      </div>
    </header>

    <main id="main-content" class="mx-auto max-w-[100rem] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <section class="mb-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div class="max-w-3xl">
          <div
            class="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-primary uppercase"
          >
            <Sparkles :size="15" aria-hidden="true" />
            AI code review studio
          </div>
          <h1
            class="font-serif text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl lg:text-6xl"
          >
            A second pair of eyes,
            <span class="text-primary">before you merge.</span>
          </h1>
          <p class="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Paste a focused code sample and get a structured review covering correctness, security,
            performance, and readability.
          </p>
        </div>

        <div
          class="hidden items-center gap-3 rounded-xl border border-border/70 bg-card/60 px-4 py-3 text-sm text-muted-foreground lg:flex"
        >
          <ShieldCheck :size="20" class="text-primary" aria-hidden="true" />
          <div>
            <p class="font-semibold text-foreground">Public demo limits</p>
            <p>20,000 characters · 10 successful reviews / 15 min</p>
          </div>
        </div>
      </section>

      <div class="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(24rem,2fr)]">
        <Card class="overflow-hidden">
          <form @submit.prevent="handleSendReview">
            <CardHeader class="border-b border-border/70 pb-4">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p class="font-serif text-xl font-semibold">Source</p>
                  <p class="mt-1 text-sm text-muted-foreground">
                    Choose the context, then paste the code you want reviewed.
                  </p>
                </div>
                <Badge variant="secondary">Workbench</Badge>
              </div>
            </CardHeader>

            <CardContent class="space-y-5 pt-5 sm:pt-6">
              <div class="grid gap-4 sm:grid-cols-2">
                <LangSelector v-model="language" />
                <TypeSelector v-model="reviewType" />
              </div>

              <CodeInput v-model="code" :language="language" />

              <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p
                  class="text-xs tabular-nums"
                  :class="code.length > MAX_CODE_LENGTH ? 'text-rose-300' : 'text-muted-foreground'"
                >
                  {{ formattedCodeLength }} / {{ formattedCodeLimit }} characters
                </p>

                <Button type="submit" size="lg" :disabled="isLoading" class="w-full sm:w-auto">
                  <LoaderCircle
                    v-if="isLoading"
                    :size="18"
                    class="animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <Sparkles v-else :size="18" aria-hidden="true" />
                  {{ isLoading ? 'Inspecting…' : 'Inspect this code' }}
                  <ArrowRight v-if="!isLoading" :size="18" aria-hidden="true" />
                </Button>
              </div>

              <p v-if="isLoading" role="status" class="text-sm text-muted-foreground">
                Your code is being reviewed.
              </p>

              <Alert v-if="errorMessage" role="alert">
                <ShieldX :size="18" class="mt-0.5 text-rose-300" aria-hidden="true" />
                <p>{{ errorMessage }}</p>
              </Alert>
            </CardContent>
          </form>
        </Card>

        <ReviewResults v-if="reviewResult" :result="reviewResult" />
        <Card v-else class="min-h-[28rem] border-dashed">
          <CardContent
            class="flex min-h-[28rem] flex-col items-center justify-center px-8 text-center"
          >
            <div
              class="mb-5 grid size-14 place-items-center rounded-2xl border border-primary/20 bg-primary/8 text-primary"
            >
              <Sparkles :size="25" aria-hidden="true" />
            </div>
            <h2 class="font-serif text-2xl font-semibold">Your review will appear here</h2>
            <p class="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
              Inspect returns a score, concise summary, prioritized issues, suggested fixes, and
              provider-reported token usage when available.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  </div>
</template>
