import { DASHBOARD_STARTER_CACHE } from '@/constants/dashboard-starters'
import type { DashboardStarterKey } from '@/types/interfaces/dashboard-starters'
import type { DashboardStarterWant } from '@/types/types/dashboard-starters'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useRef } from 'react'

export function useDashboardStarterPreviews(): DashboardStarterWant {
  const api = useDashboard()
  const client = useQueryClient()
  const queue = useRef<DashboardStarterKey[]>([])
  const failed = useRef(new Set<string>())
  const busy = useRef(false)

  const pump = useCallback(async (): Promise<void> => {
    if (busy.current) return
    busy.current = true
    const waiting = (): DashboardStarterKey | undefined =>
      queue.current.find(
        (key) =>
          !failed.current.has(JSON.stringify(key)) &&
          client.getQueryData(api.templates.starter.queryKey(key)) === undefined,
      )
    let next = waiting()
    while (next) {
      const key = next
      await client
        .fetchQuery(api.templates.starter.queryOptions(key, DASHBOARD_STARTER_CACHE))
        .catch(() => failed.current.add(JSON.stringify(key)))
      next = waiting()
    }
    busy.current = false
  }, [api, client])

  return useCallback(
    (key, first) => {
      failed.current.delete(JSON.stringify(key))
      queue.current = first ? [key, ...queue.current] : [...queue.current, key]
      void pump()
      return () => {
        queue.current = queue.current.filter((each) => each !== key)
      }
    },
    [pump],
  )
}
