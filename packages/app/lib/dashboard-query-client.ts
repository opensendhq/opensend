import {
  DASHBOARD_QUERY_RETRIES,
  DASHBOARD_QUERY_STALE_MS,
  DASHBOARD_SETTLED_CODES,
} from '@/constants/dashboard-root'
import { errorCode } from '@repo/client/lib/query-errors'
import { QueryClient } from '@tanstack/react-query'

let shared: QueryClient | undefined

const worthRetrying = (failures: number, error: unknown): boolean =>
  failures < DASHBOARD_QUERY_RETRIES && !DASHBOARD_SETTLED_CODES.includes(errorCode(error) ?? '')

export const dashboardQueryClient = (): QueryClient => {
  shared ??= new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DASHBOARD_QUERY_STALE_MS,
        retry: worthRetrying,
        refetchOnWindowFocus: true,
      },
    },
  })
  return shared
}
