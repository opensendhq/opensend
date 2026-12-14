import type { DashboardFieldKinds } from '@/types/interfaces/dashboard-lists'

export type DashboardFieldKind =
  DashboardFieldKinds[keyof DashboardFieldKinds]

export type DashboardCreateValues = Record<string, string>

export type DashboardCreateFiles = Record<string, File[]>
