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
  <div class="code-input">
    <label id="code-label" @click="focusEditor">Code to review:</label>
    <div id="code" ref="editorElement" class="code-editor" aria-labelledby="code-label"></div>
  </div>
</template>

<style scoped>
.code-editor {
  height: 24rem;
  border: 1px solid #767676;
}
</style>
