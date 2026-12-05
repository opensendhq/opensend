import type {
  DashboardFieldKinds,
  DashboardViews,
} from '@/types/interfaces/dashboard-lists'

export type DashboardView = DashboardViews[keyof DashboardViews]

export type DashboardFieldKind =
  DashboardFieldKinds[keyof DashboardFieldKinds]

export type DashboardCreateValues = Record<string, string>

export type DashboardCreateFiles = Record<string, File[]>
