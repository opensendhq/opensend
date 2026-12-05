import type { DashboardContactsImportPhases } from '@/types/interfaces/dashboard-contacts-import'

export type DashboardContactsImportPhase =
  DashboardContactsImportPhases[keyof DashboardContactsImportPhases]
