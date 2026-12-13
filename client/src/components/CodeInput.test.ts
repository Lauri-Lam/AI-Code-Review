import { beforeEach, expect, test, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CodeInput from './CodeInput.vue'

const monacoMocks = vi.hoisted(() => ({
  create: vi.fn(),
  setModelLanguage: vi.fn(),
}))

vi.mock('../monaco', () => ({
  monaco: {
    editor: {
      create: monacoMocks.create,
      setModelLanguage: monacoMocks.setModelLanguage,
    },
  },
}))

let editorValue = ''
let handleContentChange: (() => void) | undefined
const disposeChangeListener = vi.fn()
const disposeEditor = vi.fn()
const editorModel = {}
const editor = {
  getModel: vi.fn(() => editorModel),
  getValue: vi.fn(() => editorValue),
  focus: vi.fn(),
  setValue: vi.fn((value: string) => {
    editorValue = value
    handleContentChange?.()
  }),
  onDidChangeModelContent: vi.fn((handler: () => void) => {
    handleContentChange = handler
    return { dispose: disposeChangeListener }
  }),
  dispose: disposeEditor,
}

beforeEach(() => {
  vi.clearAllMocks()
  editorValue = ''
  handleContentChange = undefined
  monacoMocks.create.mockImplementation((_element, options) => {
    editorValue = options.value
    return editor
  })
})

test('creates a language-aware Monaco editor and emits edited code', () => {
  const wrapper = mount(CodeInput, {
    props: {
      modelValue: 'const answer = 42',
      language: 'TypeScript',
    },
  })

  expect(monacoMocks.create).toHaveBeenCalledWith(
    expect.any(HTMLElement),
    expect.objectContaining({
      value: 'const answer = 42',
      language: 'typescript',
      automaticLayout: true,
      minimap: { enabled: false },
      ariaLabel: 'Code to review',
      tabFocusMode: true,
      theme: 'vs-dark',
    }),
  )

  editorValue = 'const answer = 43'
  handleContentChange?.()

  expect(wrapper.emitted('update:modelValue')).toEqual([['const answer = 43']])
})

test('synchronizes external value and language changes without recreating the editor', async () => {
  const wrapper = mount(CodeInput, {
    props: {
      modelValue: 'print("hello")',
      language: 'Python',
    },
  })

  await wrapper.setProps({
    modelValue: 'console.log("hello")',
    language: 'JavaScript',
  })

  expect(editor.setValue).toHaveBeenCalledWith('console.log("hello")')
  expect(monacoMocks.setModelLanguage).toHaveBeenCalledWith(editorModel, 'javascript')
  expect(monacoMocks.create).toHaveBeenCalledOnce()
  expect(wrapper.emitted('update:modelValue')).toBeUndefined()
})

test('disposes Monaco resources when the component unmounts', () => {
  const wrapper = mount(CodeInput, {
    props: {
      modelValue: '',
      language: '',
    },
  })

  wrapper.unmount()

  expect(disposeChangeListener).toHaveBeenCalledOnce()
  expect(disposeEditor).toHaveBeenCalledOnce()
})

test('focuses the editor when its visible label is clicked', async () => {
  const wrapper = mount(CodeInput, {
    props: {
      modelValue: '',
      language: '',
    },
  })

  expect(wrapper.get('label').text()).toBe('Code to review:')
  await wrapper.get('label').trigger('click')

  expect(editor.focus).toHaveBeenCalledOnce()
})
