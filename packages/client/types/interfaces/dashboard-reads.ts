import type { DashboardRouter } from '@repo/api/types/types/dashboard-trpc'
import type { QueryClient } from '@tanstack/react-query'
import type { TRPCOptionsProxy } from '@trpc/tanstack-react-query'

export interface DashboardOpeningWindow extends Window {
  openingAnswers?: Map<string, Promise<Response | undefined>>
}

export interface DashboardReads {
  api: TRPCOptionsProxy<DashboardRouter>
  read: QueryClient['query']
  readPages: QueryClient['infiniteQuery']
}
