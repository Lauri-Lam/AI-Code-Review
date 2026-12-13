<script setup lang="ts">
import type { Language } from '@ai-code-review/contracts'
import type { editor, IDisposable } from 'monaco-editor'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { monaco } from '../monaco'
import { toMonacoLanguage } from '../monacoLanguage'

const props = defineProps<{
  modelValue: string
  language: Language | ''
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const editorElement = ref<HTMLElement | null>(null)
let codeEditor: editor.IStandaloneCodeEditor | undefined
let changeListener: IDisposable | undefined

const focusEditor = () => {
  codeEditor?.focus()
}

onMounted(() => {
  if (editorElement.value === null) {
    return
  }

  codeEditor = monaco.editor.create(editorElement.value, {
    value: props.modelValue,
    language: toMonacoLanguage(props.language),
    automaticLayout: true,
    minimap: { enabled: false },
    ariaLabel: 'Code to review',
    tabFocusMode: true,
    theme: 'vs-dark',
    fontSize: 14,
    lineHeight: 22,
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
    overviewRulerBorder: false,
    renderLineHighlight: 'gutter',
  })

  changeListener = codeEditor.onDidChangeModelContent(() => {
    const editorValue = codeEditor?.getValue() ?? ''

    if (editorValue !== props.modelValue) {
      emit('update:modelValue', editorValue)
    }
  })
})

watch(
  () => props.modelValue,
  (modelValue) => {
    if (codeEditor !== undefined && codeEditor.getValue() !== modelValue) {
      codeEditor.setValue(modelValue)
    }
  },
)

watch(
  () => props.language,
  (language) => {
    const model = codeEditor?.getModel()

    if (model !== null && model !== undefined) {
      monaco.editor.setModelLanguage(model, toMonacoLanguage(language))
    }
  },
)

onBeforeUnmount(() => {
  changeListener?.dispose()
  codeEditor?.dispose()
})
</script>
<template>
  <div class="space-y-2">
    <label
      id="code-label"
      class="inline-block cursor-text text-sm font-medium text-foreground"
      @click="focusEditor"
    >
      Code to review:
    </label>
    <div
      id="code"
      ref="editorElement"
      class="code-editor overflow-hidden rounded-lg border border-input bg-[#1e1e1e] shadow-inner focus-within:ring-2 focus-within:ring-ring/60"
      aria-labelledby="code-label"
    ></div>
  </div>
</template>

<style scoped>
.code-editor {
  height: clamp(22rem, 52vh, 36rem);
}
</style>
