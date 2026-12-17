import { ANALYTICS_IDS } from '@/constants/analytics'
import { analyticsHeld, analyticsStarted } from '@/lib/analytics'
import { SERVES_DASHBOARD } from '@repo/ui/constants/urls'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

export function useAnalytics(): void {
  const { pathname, search } = useLocation()
  const started = useRef(false)

  useEffect(() => {
    if (started.current || analyticsHeld(pathname, search)) return
    started.current = analyticsStarted(ANALYTICS_IDS, SERVES_DASHBOARD)
  }, [pathname, search])
}
