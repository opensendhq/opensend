import { dashboardHostOf } from '#api/lib/dashboard/host'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardImageFetch } from '#api/types/types/dashboard-images'

export const plainFetch: DashboardImageFetch = (url, init) => fetch(url, init)

const unlessStopped = <T>(work: Promise<T>, signal: AbortSignal | null | undefined): Promise<T> => {
  if (!signal) return work
  return new Promise((resolve, reject) => {
    const stopped = (): void => reject(signal.reason)
    signal.addEventListener('abort', stopped, { once: true })
    if (signal.aborted) stopped()
    void work.then(resolve, reject).finally(() => signal.removeEventListener('abort', stopped))
  })
}

export const outboundFetch = (
  store: DashboardStore,
  ownOrigin: string | null = null,
): DashboardImageFetch => {
  const { reach } = dashboardHostOf(store)
  if (!reach) return plainFetch
  return (url, init) =>
    new URL(url).origin === ownOrigin
      ? plainFetch(url, init)
      : unlessStopped(reach(url, { ...init, redirect: 'manual' }), init.signal)
}
