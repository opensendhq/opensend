import {
  HOMEPAGE_STATUS_CHECKING,
  HOMEPAGE_STATUS_DOWN,
  HOMEPAGE_STATUS_QUERY_KEY,
  HOMEPAGE_STATUS_REFRESH_MS,
  HOMEPAGE_STATUS_UP,
} from '@/constants/homepage'
import { useStatusPage } from '@/hooks/use-status-page'
import { homepageHealth, homepageReportedStatus } from '@/lib/homepage-status'
import type { HomepageStatusState } from '@/types/interfaces/homepage'
import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { useQuery } from '@tanstack/react-query'

export function useHomepageStatus(): HomepageStatusState {
  const query = useQuery({
    queryKey: HOMEPAGE_STATUS_QUERY_KEY,
    queryFn: homepageHealth,
    staleTime: HOMEPAGE_STATUS_REFRESH_MS,
    refetchInterval: HOMEPAGE_STATUS_REFRESH_MS,
    retry: false,
    refetchOnWindowFocus: false,
  })
  const summary = useStatusPage()
  const hydrated = useHydrated()

  if (!hydrated || query.isPending) return HOMEPAGE_STATUS_CHECKING
  if (!query.data) return HOMEPAGE_STATUS_DOWN
  return homepageReportedStatus(summary) ?? HOMEPAGE_STATUS_UP
}
