import {
  SITE_STATUS_CHECKS_MAX,
  SITE_STATUS_INTERVAL_MS,
  SITE_STATUS_QUERY_KEY,
} from '@/constants/site-status'
import { siteStatusCheck, siteStatusStateOf } from '@/lib/site-status'
import type { SiteStatus, SiteStatusCheck } from '@/types/interfaces/site-status'
import { useQuery, useQueryClient } from '@tanstack/react-query'

export function useSiteStatus(): SiteStatus {
  const client = useQueryClient()
  const query = useQuery({
    queryKey: SITE_STATUS_QUERY_KEY,
    queryFn: async ({ signal }) => {
      const earlier = client.getQueryData<SiteStatusCheck[]>(SITE_STATUS_QUERY_KEY) ?? []
      const check = await siteStatusCheck(signal)
      return [...earlier, check].slice(-SITE_STATUS_CHECKS_MAX)
    },
    staleTime: SITE_STATUS_INTERVAL_MS,
    gcTime: 0,
    refetchInterval: SITE_STATUS_INTERVAL_MS,
    refetchOnWindowFocus: false,
    retry: false,
  })
  const checks = query.data ?? []
  const last = checks.at(-1) ?? null

  return {
    state: siteStatusStateOf(last),
    checks,
    last,
    checking: query.isFetching,
    check: () => void query.refetch(),
  }
}
