import { DASHBOARD_STARTER_CACHE } from '@/constants/dashboard-starters'
import { DASHBOARD_PAGE_SIZE_MAX } from '@repo/api/constants/dashboard'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardStarters(enabled: boolean) {
  const api = useDashboard()
  return useQuery(
    api.templates.starters.queryOptions(
      { limit: DASHBOARD_PAGE_SIZE_MAX },
      { ...DASHBOARD_STARTER_CACHE, enabled },
    ),
  )
}
