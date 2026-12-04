import type { Language } from '@ai-code-review/contracts'

const monacoLanguageByReviewLanguage: Record<Language, string> = {
  Python: 'python',
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  'C#': 'csharp',
  Java: 'java',
}

export const toMonacoLanguage = (language: Language | ''): string =>
  language === '' ? 'plaintext' : monacoLanguageByReviewLanguage[language]
