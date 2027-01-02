import type { DashboardParamsState, DashboardPendingParams } from '@/types/interfaces/list-params'
import { useCallback } from 'react'
import { useLocation, useSearchParams } from 'react-router'

let pending: DashboardPendingParams | null = null

export function useDashboardParams(): DashboardParamsState {
  const [params, setParams] = useSearchParams()
  const { key } = useLocation()

  const change = useCallback(
    (changes: Record<string, string>) => {
      const next = new URLSearchParams(pending && pending.key === key ? pending.next : params)
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value)
        else next.delete(name)
      }
      pending = { key, next }
      setParams(next, { replace: true })
    },
    [key, params, setParams],
  )

  return { params, change }
}
