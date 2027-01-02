import { useDashboardSettingsTabs } from '@/hooks/use-dashboard-settings-tabs'
import { dashboardSettingsPlaceAt } from '@/lib/dashboard-settings-place'
import type { DashboardSettingsPlace } from '@/types/interfaces/dashboard'
import { useSearchParams } from 'react-router'

export function useDashboardSettingsPage(): DashboardSettingsPlace {
  const [params] = useSearchParams()
  return dashboardSettingsPlaceAt(useDashboardSettingsTabs(), params)
}
