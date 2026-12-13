import { describe, expect, test } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import LangSelector from './LangSelector.vue'
import TypeSelector from './TypeSelector.vue'

describe.each([
  {
    name: 'language selector',
    component: LangSelector,
    option: 'TypeScript',
  },
  {
    name: 'review-focus selector',
    component: TypeSelector,
    option: 'Security',
  },
])('$name', ({ component, option }) => {
  test('opens a custom listbox and emits the selected value', async () => {
    const wrapper = mount(component, {
      attachTo: document.body,
      props: { modelValue: '' },
    })

    await wrapper.get('[role="combobox"]').trigger('pointerdown', {
      button: 0,
      ctrlKey: false,
    })
    await flushPromises()

    const listbox = document.body.querySelector('[role="listbox"]')
    expect(listbox).not.toBeNull()

    const matchingOption = Array.from(
      document.body.querySelectorAll<HTMLElement>('[role="option"]'),
    ).find((element) => element.textContent?.trim() === option)

    if (matchingOption === undefined) {
      throw new Error(`Could not find the ${option} option.`)
    }

    matchingOption.click()
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')).toEqual([[option]])
  })
})
