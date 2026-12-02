import axios from 'axios'
import { env } from '@/lib/env'
import type { HealthStatus } from '@/types'

export async function checkApiHealth(): Promise<HealthStatus> {
  const startedAt = performance.now()
  try {
    const response = await axios.get<{ status: string; service: string }>(
      `${env.apiBaseUrl}/api/health`,
      { timeout: 4000 },
    )
    const latencyMs = Math.round(performance.now() - startedAt)
    return {
      status: response.data.status === 'healthy' ? 'healthy' : 'unreachable',
      service: response.data.service || 'ContextAI API',
      checkedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      latencyMs,
    }
  } catch {
    return {
      status: 'unreachable',
      service: 'ContextAI API',
      checkedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    }
  }
}
