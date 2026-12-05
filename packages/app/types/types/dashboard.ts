import type {
  DashboardPanels,
  DashboardScreens,
  DashboardSettingsTabs,
} from '@/types/interfaces/dashboard'
import type { AppPath } from '@repo/api/types/types/paths'

export type DashboardScreen =
  DashboardScreens[keyof DashboardScreens]

export type DashboardSettingsTab =
  DashboardSettingsTabs[keyof DashboardSettingsTabs]

export type DashboardAppPath = Extract<AppPath, `/dashboard/${string}`>

export type DashboardPanel = DashboardPanels[keyof DashboardPanels]
