import { describe, expect, test } from 'vitest'
import { resolveApiUrl } from './config'

describe('API URL configuration', () => {
  test('uses the local server when no URL is configured', () => {
    expect(resolveApiUrl(undefined)).toBe('http://localhost:3000')
    expect(resolveApiUrl('   ')).toBe('http://localhost:3000')
  })

  test('uses the configured API URL without trailing slashes', () => {
    expect(resolveApiUrl(' https://ai-code-review-api.onrender.com/// ')).toBe(
      'https://ai-code-review-api.onrender.com',
    )
  })
})
