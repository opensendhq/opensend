import type { DashboardParamsState, DashboardPendingParams } from '@/types/interfaces/list-params'
import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

let pending: DashboardPendingParams | null = null

export function useDashboardParams(): DashboardParamsState {
  const [params, setParams] = useSearchParams()

  const change = useCallback(
    (changes: Record<string, string>) => {
      const base = params.toString()
      const next = new URLSearchParams(pending && pending.base === base ? pending.next : params)
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value)
        else next.delete(name)
      }
      pending = { base, next }
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  return { params, change }
}
