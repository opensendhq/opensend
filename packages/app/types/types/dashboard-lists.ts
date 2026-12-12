import type { DashboardFieldKinds, DashboardMessageTabs } from '@/types/interfaces/dashboard-lists'

export type DashboardFieldKind =
  DashboardFieldKinds[keyof DashboardFieldKinds]

export type DashboardCreateValues = Record<string, string>

export type DashboardCreateFiles = Record<string, File[]>

export type DashboardMessageTab = DashboardMessageTabs[keyof DashboardMessageTabs]
