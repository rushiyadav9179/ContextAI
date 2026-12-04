export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  appName: 'ContextAI',
  isDemoMode: false
} as const