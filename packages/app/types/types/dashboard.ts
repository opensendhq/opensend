import type {
  DashboardPanels,
  DashboardScreens,
  DashboardSettingsTabs,
  DashboardSettingsViews,
} from '@/types/interfaces/dashboard'
import type { AppPaths } from '@repo/api/types/interfaces/app-paths'

export type DashboardScreen =
  DashboardScreens[keyof DashboardScreens]

export type DashboardSettingsTab =
  DashboardSettingsTabs[keyof DashboardSettingsTabs]

export type DashboardSettingsView =
  DashboardSettingsViews[keyof DashboardSettingsViews]

export type DashboardAppPath = AppPaths[Extract<keyof AppPaths, `DASHBOARD_${string}`>]

export type DashboardPanel = DashboardPanels[keyof DashboardPanels]
