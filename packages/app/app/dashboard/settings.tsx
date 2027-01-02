import { DASHBOARD_SETTINGS_EVERY_TAB } from '@/constants/dashboard-settings-tabs'
import { DashboardSettings } from '@/components/dashboard/dashboard-settings'
import { dashboardSettingsPlaceAt } from '@/lib/dashboard-settings-place'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'
import type { MetaArgs } from 'react-router'

export const meta = ({ location }: MetaArgs) => {
  const params = new URLSearchParams(location.search)
  const { entry } = dashboardSettingsPlaceAt(DASHBOARD_SETTINGS_EVERY_TAB(), params)
  return dashboardMeta(entry?.label ?? DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]?.())
}

export default function DashboardSettingsRoute() {
  return <DashboardSettings />
}
