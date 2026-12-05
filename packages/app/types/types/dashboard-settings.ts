import type { DashboardSettingsConnectionStatuses, DashboardSettingsInvoiceStatuses } from '@/types/interfaces/dashboard-settings'

export type DashboardSettingsConnectionStatus =
  DashboardSettingsConnectionStatuses[keyof DashboardSettingsConnectionStatuses]

export type DashboardSettingsInvoiceStatus =
  DashboardSettingsInvoiceStatuses[keyof DashboardSettingsInvoiceStatuses]
