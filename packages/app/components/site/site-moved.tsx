import { DashboardHydrateFallback } from '@/components/dashboard/dashboard-hydrate-fallback'
import { SiteNotFound } from '@/components/site/site-not-found'
import { SURFACE_OUTSIDE } from '@/constants/web-surfaces'
import { surfaceTargetOf } from '@/lib/web-surface'
import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router'

export function SiteMoved() {
  const location = useLocation()
  const target = surfaceTargetOf(location)
  const outside = target !== null && SURFACE_OUTSIDE.test(target)

  useEffect(() => {
    if (outside && target) window.location.replace(target)
  }, [outside, target])

  if (target === null) return <SiteNotFound />
  if (outside) return <DashboardHydrateFallback />
  return <Navigate to={target} replace />
}
