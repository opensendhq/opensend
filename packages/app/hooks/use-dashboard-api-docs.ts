import { DASHBOARD_API_DOCS_QUERY_KEY } from '@/constants/dashboard-api'
import type { DashboardApiDocsContent } from '@/types/interfaces/design-system-api'
import { useQuery } from '@tanstack/react-query'

export function useDashboardApiDocs(screen: string) {
  return useQuery({
    queryKey: [...DASHBOARD_API_DOCS_QUERY_KEY, screen],
    queryFn: async (): Promise<DashboardApiDocsContent> => {
      const docs = await import('@/lib/dashboard-api-docs')
      return docs.dashboardApiDocsOf(screen)
    },
    staleTime: Number.POSITIVE_INFINITY,
  })
}
