import { DASHBOARD_OPENING_FRAME, DASHBOARD_OPENINGS } from '@/constants/dashboard-openings'
import { openingAsksOf, openingPlaceOf } from '@/lib/dashboard-opening-place'
import { dashboardQueryClient } from '@/lib/dashboard-query-client'
import { dashboardReads } from '@repo/client/lib/dashboard-reads'
import { dashboardFetch } from '@repo/client/lib/dashboard-fetch'
import { preloadDashboardPage } from '@/lib/dashboard-page-files'
import { earlyAnswer } from '@repo/client/lib/early-answers'
import type { Path } from 'react-router'

export const askDashboardOpening = ({ pathname, search }: Omit<Path, 'hash'>): void => {
  const place = openingPlaceOf(DASHBOARD_OPENINGS, pathname)
  const asks = place && openingAsksOf(place.page, search)
  const reads = dashboardReads(earlyAnswer, dashboardQueryClient())
  void Promise.allSettled([
    ...DASHBOARD_OPENING_FRAME(reads, ''),
    ...(place && asks ? asks(reads, place.id) : []),
  ])
}

export const prefetchDashboardPage = ({ pathname, search }: Omit<Path, 'hash'>): void => {
  preloadDashboardPage({ pathname })
  const place = openingPlaceOf(DASHBOARD_OPENINGS, pathname)
  const asks = place && openingAsksOf(place.page, search)
  if (!place || !asks) return
  void Promise.allSettled(asks(dashboardReads(dashboardFetch, dashboardQueryClient()), place.id))
}
