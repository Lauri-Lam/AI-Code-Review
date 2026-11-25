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
