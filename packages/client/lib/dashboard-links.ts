import {
  DASHBOARD_CHECKOUT_CALLS,
  DASHBOARD_FRAME_READS,
  DASHBOARD_LONE_CALLS,
} from '#client/constants/dashboard-reads'
import type { DashboardRouter } from '@repo/api/types/types/dashboard-trpc'
import type { DashboardAsker } from '#client/types/types/dashboard-reads'
import { httpBatchLink, splitLink, type TRPCLink } from '@trpc/client'
import { addressInTheme } from '#client/lib/dashboard-address'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import superjson from 'superjson'

const requests = (ask: DashboardAsker, maxItems?: number): TRPCLink<DashboardRouter> =>
  httpBatchLink({
    url: `${BACKEND_URL}${API_PATHS.DASHBOARD_TRPC}`,
    transformer: superjson,
    maxItems,
    fetch: (url, options) => ask(String(url), { ...(options as RequestInit) }),
  })

export const dashboardLinks = (ask: DashboardAsker): TRPCLink<DashboardRouter>[] => [
  splitLink({
    condition: ({ path }) => DASHBOARD_LONE_CALLS.has(path),
    true: requests(ask, 1),
    false: splitLink({
      condition: ({ path }) => DASHBOARD_FRAME_READS.has(path),
      true: requests(ask),
      false: splitLink({
        condition: ({ path }) => DASHBOARD_CHECKOUT_CALLS.has(path),
        true: requests((address, init) => ask(addressInTheme(address), init)),
        false: requests(ask),
      }),
    }),
  }),
]
