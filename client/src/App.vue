<script setup lang="ts">
import {
  reviewResultSchema,
  type ReviewRequest,
  type ReviewResult,
  type Language,
  type ReviewType,
} from '@ai-code-review/contracts'
import { ref } from 'vue'
import CodeInput from './components/CodeInput.vue'
import LangSelector from './components/LangSelector.vue'
import TypeSelector from './components/TypeSelector.vue'
import ReviewResults from './components/ReviewResults.vue'
import { API_URL } from './config'

const code = ref('')
const language = ref<Language | ''>('')
const reviewType = ref<ReviewType | ''>('')

const errorMessage = ref('')
const isLoading = ref(false)

const reviewResult = ref<null | ReviewResult>(null)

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

    const unReviewedCode: ReviewRequest = {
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
      body: JSON.stringify(unReviewedCode),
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
  <div>
    <ReviewResults v-if="reviewResult" :result="reviewResult" />
    <CodeInput v-model="code" :language="language" />
    <LangSelector v-model="language" />
    <TypeSelector v-model="reviewType" />
    <button @click="handleSendReview" :disabled="isLoading">
      {{ isLoading ? 'Reviewing...' : 'Review Code' }}
    </button>
    <p v-if="isLoading" role="status">Your code is being reviewed.</p>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
  </div>
</template>
