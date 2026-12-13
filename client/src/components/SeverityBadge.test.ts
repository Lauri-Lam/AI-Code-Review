import { expect, test } from 'vitest'
import { mount } from '@vue/test-utils'
import { ISSUE_SEVERITIES } from '@ai-code-review/contracts'
import SeverityBadge from './SeverityBadge.vue'

test.each(ISSUE_SEVERITIES)('renders the %s severity as visible text', (severity) => {
  const wrapper = mount(SeverityBadge, {
    props: { severity },
  })

  expect(wrapper.text()).toBe(severity)
  expect(wrapper.attributes('data-severity')).toBe(severity)
})
