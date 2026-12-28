import { nothingHasFocus } from '@repo/ui/lib/nothing-has-focus'
import { focusRowAt } from '@/lib/dashboard-threads'
import type { DashboardListPlace } from '@/types/interfaces/dashboard-threads'
import { useEffect, useRef } from 'react'

export function useDashboardListPlace(shown: unknown): DashboardListPlace {
  const place = useRef<number | null>(null)

  useEffect(() => {
    const at = place.current
    place.current = null
    if (at !== null && nothingHasFocus()) focusRowAt(at)
  }, [shown])

  return {
    keep: (index) => {
      place.current = index
    },
    forget: () => {
      place.current = null
    },
  }
}
