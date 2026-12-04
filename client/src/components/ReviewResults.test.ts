import { expect, test } from 'vitest'
import { mount } from '@vue/test-utils'
import ReviewResults from './ReviewResults.vue'

test('renders issue details and omits a line number when none applies', () => {
  const wrapper = mount(ReviewResults, {
    props: {
      result: {
        score: 90,
        summary: 'The code is generally sound.',
        issues: [
          {
            severity: 'low',
            title: 'Unclear name',
            explanation: 'The variable name does not describe its purpose.',
            suggestedFix: 'Use a domain-specific name.',
            lineNumber: null,
          },
        ],
      },
    },
  })

  expect(wrapper.text()).toContain('90')
  expect(wrapper.text()).toContain('The code is generally sound.')
  expect(wrapper.text()).toContain('Unclear name')
  expect(wrapper.text()).toContain('The variable name does not describe its purpose.')
  expect(wrapper.text()).toContain('Use a domain-specific name.')
  expect(wrapper.text()).not.toContain('Line Number:')
  expect(wrapper.text()).not.toContain('Token Usage')
})

test('renders provider token usage when it is available', () => {
  const wrapper = mount(ReviewResults, {
    props: {
      result: {
        score: 90,
        summary: 'The code is generally sound.',
        issues: [],
        tokenUsage: {
          inputTokens: 500,
          outputTokens: 150,
          totalTokens: 650,
        },
      },
    },
  })

  expect(wrapper.text()).toContain('Token Usage')
  expect(wrapper.text()).toContain('Input tokens:')
  expect(wrapper.text()).toContain('500')
  expect(wrapper.text()).toContain('Output tokens:')
  expect(wrapper.text()).toContain('150')
  expect(wrapper.text()).toContain('Total tokens:')
  expect(wrapper.text()).toContain('650')
})

test('renders the empty state when a review has no issues', () => {
  const wrapper = mount(ReviewResults, {
    props: {
      result: {
        score: 100,
        summary: 'No issues found.',
        issues: [],
      },
    },
  })

  expect(wrapper.text()).toContain('No issues to show!')
  expect(wrapper.find('ul').exists()).toBe(false)
})
