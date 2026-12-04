import { afterEach, describe, expect, test, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import App from './App.vue'

vi.mock('./components/CodeInput.vue', async () => {
  const { defineComponent, h } = await import('vue')

  return {
    default: defineComponent({
      name: 'CodeInputStub',
      props: {
        modelValue: { type: String, required: true },
        language: { type: String, required: true },
      },
      emits: ['update:modelValue'],
      setup(props, { emit }) {
        return () =>
          h('textarea', {
            id: 'code',
            value: props.modelValue,
            onInput: (event: Event) =>
              emit('update:modelValue', (event.target as HTMLTextAreaElement).value),
          })
      },
    }),
  }
})

vi.mock('./config', () => ({
  API_URL: 'https://ai-code-review-api.onrender.com',
}))

const reviewResult = {
  score: 84,
  summary: 'The code works but needs validation.',
  tokenUsage: {
    inputTokens: 500,
    outputTokens: 150,
    totalTokens: 650,
  },
  issues: [
    {
      severity: 'medium',
      title: 'Missing validation',
      explanation: 'The input is used without validation.',
      suggestedFix: 'Validate the input first.',
      lineNumber: 3,
    },
  ],
}

const createJsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const createTextResponse = (body: string, status: number): Response =>
  new Response(body, {
    status,
    headers: { 'Content-Type': 'text/plain' },
  })

const fillReviewForm = async (wrapper: VueWrapper) => {
  await wrapper.get('#code').setValue('const value = userInput;')
  await wrapper.get('#language').setValue('TypeScript')
  await wrapper.get('#type').setValue('Security')
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('review submission', () => {
  test('rejects an incomplete form before making a request', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(App)

    await wrapper.get('button').trigger('click')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(wrapper.get('[role="alert"]').text()).toBe('All fields must have values!')
  })

  test('sends the completed form and displays a successful review', async () => {
    const fetchMock = vi.fn().mockResolvedValue(createJsonResponse(reviewResult))
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(App)
    await fillReviewForm(wrapper)

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledOnce()
    expect(wrapper.getComponent({ name: 'CodeInputStub' }).props('language')).toBe('TypeScript')
    expect(fetchMock).toHaveBeenCalledWith('https://ai-code-review-api.onrender.com/api/reviews', {
      method: 'POST',
      headers: {
        'Content-type': 'application/json',
      },
      body: JSON.stringify({
        code: 'const value = userInput;',
        language: 'TypeScript',
        reviewType: 'Security',
      }),
    })
    expect(wrapper.text()).toContain('The code works but needs validation.')
    expect(wrapper.text()).toContain('Missing validation')
    expect(wrapper.text()).toContain('Line Number:')
    expect(wrapper.text()).toContain('3')
    expect(wrapper.text()).toContain('Token Usage')
    expect(wrapper.text()).toContain('500')
    expect(wrapper.text()).toContain('150')
    expect(wrapper.text()).toContain('650')
  })

  test('disables submission and announces progress while waiting', async () => {
    let resolveResponse!: (response: Response) => void
    const pendingResponse = new Promise<Response>((resolve) => {
      resolveResponse = resolve
    })
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(pendingResponse))
    const wrapper = mount(App)
    await fillReviewForm(wrapper)

    await wrapper.get('button').trigger('click')

    expect((wrapper.get('button').element as HTMLButtonElement).disabled).toBe(true)
    expect(wrapper.get('[role="status"]').text()).toBe('Your code is being reviewed.')

    resolveResponse(createJsonResponse(reviewResult))
    await flushPromises()

    expect((wrapper.get('button').element as HTMLButtonElement).disabled).toBe(false)
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  })

  test('displays the backend error when the server rejects a request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createJsonResponse({ error: 'Invalid review request' }, 400)),
    )
    const wrapper = mount(App)
    await fillReviewForm(wrapper)

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toBe('Invalid review request')
  })

  test('uses the HTTP status when an error response is not JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createTextResponse('Service temporarily unavailable', 503)),
    )
    const wrapper = mount(App)
    await fillReviewForm(wrapper)

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toBe('Request failed with status 503.')
  })

  test('rejects a successful response that violates the shared review contract', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createJsonResponse({ score: 84, summary: 'Incomplete result' })),
    )
    const wrapper = mount(App)
    await fillReviewForm(wrapper)

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toBe('Could not complete the review request.')
    expect(wrapper.text()).not.toContain('Incomplete result')
  })

  test('displays a generic error when the network request fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network unavailable')))
    const wrapper = mount(App)
    await fillReviewForm(wrapper)

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toBe('Could not complete the review request.')
    expect((wrapper.get('button').element as HTMLButtonElement).disabled).toBe(false)
  })
})
