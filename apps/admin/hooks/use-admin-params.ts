import type { AdminParamsState } from '@/types/interfaces/admin-data'
import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

export function useAdminParams(): AdminParamsState {
  const [params, setParams] = useSearchParams()

  const change = useCallback(
    (changes: Record<string, string>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value)
            else next.delete(name)
          }
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  return { params, change }
}
