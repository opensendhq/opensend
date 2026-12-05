import type { DashboardLogParams } from '@/types/interfaces/dashboard-logs'

export type DashboardLogParam = DashboardLogParams[keyof DashboardLogParams]

export type DashboardLogFilter = Partial<Record<DashboardLogParam, string>>
