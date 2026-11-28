const DEFAULT_API_URL = 'http://localhost:3000'

export const resolveApiUrl = (configuredUrl: string | undefined): string => {
  const apiUrl = configuredUrl?.trim() || DEFAULT_API_URL
  return apiUrl.replace(/\/+$/, '')
}

export const API_URL = resolveApiUrl(import.meta.env.VITE_API_URL)
