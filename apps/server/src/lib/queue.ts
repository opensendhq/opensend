import type { DashboardEnv } from '@repo/api/types/interfaces/dashboard'
import type { DashboardDefer } from '@repo/api/types/types/dashboard'
import { handleDashboardQueue } from '@repo/api/workers/dashboard'
import { setTimeout as sleep } from 'node:timers/promises'
import { SERVER_QUEUE_RETRY_MS } from '#server/constants/server'
import { errorText } from '#server/lib/log'
import type { ServerLog, ServerQueue } from '#server/types/interfaces/server'

export const startQueue = (
  env: DashboardEnv,
  defer: DashboardDefer,
  log: ServerLog,
): ServerQueue => {
  const stopping = new AbortController()
  const { signal } = stopping

  const turn = async (): Promise<number | null> => {
    try {
      return await handleDashboardQueue(env, signal, defer)
    } catch (error) {
      log.error('queue_failed', { error: errorText(error) })
      return SERVER_QUEUE_RETRY_MS
    }
  }

  const run = async (): Promise<void> => {
    while (!signal.aborted) {
      const pause = await turn()
      if (pause === null) return
      if (pause > 0) await sleep(pause, undefined, { signal }).catch(() => undefined)
    }
  }

  const running = run()
  return {
    stop: () => {
      stopping.abort()
      return running
    },
  }
}
