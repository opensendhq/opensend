import { DashboardHydrateFallback } from '@/components/dashboard/dashboard-hydrate-fallback'
import type { DashboardLatePageProps } from '@/types/interfaces/dashboard'
import { Suspense } from 'react'

export function DashboardLatePage({ children }: DashboardLatePageProps) {
  return <Suspense fallback={<DashboardHydrateFallback />}>{children}</Suspense>
}
