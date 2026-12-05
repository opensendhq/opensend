import { dashboardSettingsTabs } from '@/constants/dashboard-settings-tabs'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import type { DashboardSettingsTabEntry } from '@/types/interfaces/dashboard'

export function useDashboardSettingsTabs(): DashboardSettingsTabEntry[] {
  return dashboardSettingsTabs(useDashboardServer().data?.selfHosted === true)
}
