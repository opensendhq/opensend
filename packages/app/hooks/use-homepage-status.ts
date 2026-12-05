import {
  HOMEPAGE_STATUS_CHECKING,
  HOMEPAGE_STATUS_DOWN,
  HOMEPAGE_STATUS_QUERY_KEY,
  HOMEPAGE_STATUS_REFRESH_MS,
  HOMEPAGE_STATUS_UP,
} from '@/constants/homepage'
import { homepageHealth } from '@/lib/homepage-status'
import { useQuery } from '@tanstack/react-query'
import type { StatusState } from '@repo/ui/types/interfaces/status'

export function useHomepageStatus(): StatusState {
  const query = useQuery({
    queryKey: HOMEPAGE_STATUS_QUERY_KEY,
    queryFn: homepageHealth,
    staleTime: HOMEPAGE_STATUS_REFRESH_MS,
    refetchInterval: HOMEPAGE_STATUS_REFRESH_MS,
    retry: false,
    refetchOnWindowFocus: false,
  })

  if (query.isPending) return HOMEPAGE_STATUS_CHECKING
  return query.data ? HOMEPAGE_STATUS_UP : HOMEPAGE_STATUS_DOWN
}
