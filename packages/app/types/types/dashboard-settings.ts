import type { DashboardSettingsInvoiceStatuses } from '@/types/interfaces/dashboard-settings'

export type DashboardSettingsInvoiceStatus =
  DashboardSettingsInvoiceStatuses[keyof DashboardSettingsInvoiceStatuses]
