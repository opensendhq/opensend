import type { DashboardReads } from '#client/types/interfaces/dashboard-reads'
import type { DashboardRouter } from '@repo/api/types/types/dashboard-trpc'
import type { DashboardAsker } from '#client/types/types/dashboard-reads'
import { createTRPCOptionsProxy } from '@trpc/tanstack-react-query'
import { dashboardLinks } from '#client/lib/dashboard-links'
import type { QueryClient } from '@tanstack/react-query'
import { createTRPCClient } from '@trpc/client'

export const dashboardReads = (ask: DashboardAsker, queryClient: QueryClient): DashboardReads => ({
  api: createTRPCOptionsProxy<DashboardRouter>({
    client: createTRPCClient<DashboardRouter>({ links: dashboardLinks(ask) }),
    queryClient,
  }),
  read: (options) => queryClient.query(options),
  readPages: (options) => queryClient.infiniteQuery(options),
})
