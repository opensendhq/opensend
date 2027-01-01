import { ANALYTICS_IDS } from '@/constants/analytics'
import { analyticsHeld, analyticsQueued, analyticsToolsOf } from '@/lib/analytics'
import type { AnalyticsTool } from '@/types/interfaces/analytics'
import { SERVES_DASHBOARD } from '@repo/ui/constants/urls'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

export function useAnalytics(): void {
  const { pathname, search } = useLocation()
  const tools = useRef<AnalyticsTool[] | null>(null)

  useEffect(() => {
    if (analyticsHeld(pathname, search)) return
    tools.current ??= analyticsToolsOf(ANALYTICS_IDS)
    return analyticsQueued(tools.current, SERVES_DASHBOARD)
  }, [pathname, search])
}
