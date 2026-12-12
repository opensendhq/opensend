import { STATUS_PAGE_QUERY_KEY, STATUS_PAGE_REFRESH_MS } from '@/constants/status-page'
import { statusPageSummary } from '@/lib/status-page'
import type { StatusPageSummary } from '@/types/interfaces/status-page'
import { STATUS_PAGE_URL } from '@repo/ui/constants/urls'
import { useQuery } from '@tanstack/react-query'

export function useStatusPage(): StatusPageSummary | null {
  const query = useQuery({
    queryKey: STATUS_PAGE_QUERY_KEY,
    queryFn: () => statusPageSummary(),
    enabled: STATUS_PAGE_URL !== '',
    staleTime: STATUS_PAGE_REFRESH_MS,
    refetchInterval: STATUS_PAGE_REFRESH_MS,
    retry: false,
    refetchOnWindowFocus: false,
  })
  return query.data ?? null
}
