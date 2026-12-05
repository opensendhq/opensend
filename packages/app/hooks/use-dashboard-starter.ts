import { DASHBOARD_STARTER_CACHE } from '@/constants/dashboard-starters'
import type { DashboardStarterKey } from '@/types/interfaces/dashboard-starters'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query'

export function useDashboardStarter(key: DashboardStarterKey | null) {
  const api = useDashboard()
  return useQuery(
    api.templates.starter.queryOptions(key ?? skipToken, {
      ...DASHBOARD_STARTER_CACHE,
      enabled: false,
      placeholderData: keepPreviousData,
    }),
  )
}
