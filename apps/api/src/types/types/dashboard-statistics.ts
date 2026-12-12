import type { DashboardStatisticsKinds } from '#api/types/interfaces/dashboard-statistics'

export type DashboardStatisticsKind = DashboardStatisticsKinds[keyof DashboardStatisticsKinds]
