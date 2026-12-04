import { describe, expect, test } from 'vitest'
import { toMonacoLanguage } from './monacoLanguage'

describe('toMonacoLanguage', () => {
  test.each([
    ['', 'plaintext'],
    ['Python', 'python'],
    ['JavaScript', 'javascript'],
    ['TypeScript', 'typescript'],
    ['C#', 'csharp'],
    ['Java', 'java'],
  ] as const)('maps %s to %s', (language, expectedLanguage) => {
    expect(toMonacoLanguage(language)).toBe(expectedLanguage)
  })
})
