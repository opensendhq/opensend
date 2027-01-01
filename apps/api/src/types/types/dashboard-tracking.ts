import type { DashboardTrackedKinds } from '#api/types/interfaces/dashboard-tracking'

export type DashboardTrackedKind = DashboardTrackedKinds[keyof DashboardTrackedKinds]
