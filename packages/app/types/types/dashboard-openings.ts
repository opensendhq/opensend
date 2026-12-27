import type { dashboardReads } from '@repo/client/lib/dashboard-reads'

export type DashboardOpeningAsks = (
  reads: ReturnType<typeof dashboardReads>,
  id: string,
) => Promise<unknown>[]
