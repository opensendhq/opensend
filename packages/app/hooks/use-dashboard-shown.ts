import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

export function useDashboardShown(): RefObject<boolean> {
  const shown = useRef(false)

  useEffect(() => {
    shown.current = true
    return () => {
      shown.current = false
    }
  }, [])

  return shown
}
