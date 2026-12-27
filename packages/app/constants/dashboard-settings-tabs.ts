import {
  BellSlash,
  CreditCard,
  DownloadSimple,
  Files,
  Gauge,
  GearSix,
  HardDrives,
  Plugs,
  ShieldCheck,
  UsersThree,
} from '@phosphor-icons/react'
import {
  DASHBOARD_SERVER_TAB_LABEL,
  DASHBOARD_SECURITY_TAB_LABEL,
} from '@/constants/dashboard-settings-labels'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import type { DashboardSettingsTabEntry } from '@/types/interfaces/dashboard'
import type { ShellMenuGroup } from '@repo/ui/types/interfaces/shell'
import type { DashboardSettingsTab } from '@/types/types/dashboard'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SETTINGS_TABS = (): DashboardSettingsTabEntry[] => [
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.USAGE,
    label: m['dashboard.settingsTabs.settingsTabs.usage.label'](),
    icon: Gauge,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.BILLING,
    label: m['dashboard.settingsTabs.settingsTabs.billing.label'](),
    icon: CreditCard,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.TEAM,
    label: m['dashboard.settingsTabs.settingsTabs.team.label'](),
    icon: UsersThree,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.SECURITY,
    label: DASHBOARD_SECURITY_TAB_LABEL(),
    icon: ShieldCheck,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS,
    label: m['dashboard.settingsTabs.settingsTabs.integrations.label'](),
    icon: Plugs,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.UNSUBSCRIBE_PAGE,
    label: m['dashboard.settingsTabs.settingsTabs.unsubscribePage.label'](),
    icon: BellSlash,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.IMPORT,
    label: m['dashboard.settingsTabs.settingsTabs.import.label'](),
    icon: DownloadSimple,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.DOCUMENTS,
    label: m['dashboard.settingsTabs.settingsTabs.documents.label'](),
    icon: Files,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.GENERAL,
    label: m['dashboard.settingsTabs.settingsTabs.general.label'](),
    icon: GearSix,
  },
]

export const DASHBOARD_SETTINGS_SERVER_TAB = (): DashboardSettingsTabEntry => ({
  id: DASHBOARD_SETTINGS_TAB_IDS.SERVER,
  label: DASHBOARD_SERVER_TAB_LABEL(),
  icon: HardDrives,
})

export const DASHBOARD_SETTINGS_CLOUD_TABS: DashboardSettingsTab[] = [
  DASHBOARD_SETTINGS_TAB_IDS.BILLING,
  DASHBOARD_SETTINGS_TAB_IDS.DOCUMENTS,
]

export const dashboardSettingsTabs = (selfHosted: boolean): DashboardSettingsTabEntry[] =>
  selfHosted
    ? [
        ...DASHBOARD_SETTINGS_TABS().filter(
          (tab) => !DASHBOARD_SETTINGS_CLOUD_TABS.includes(tab.id),
        ),
        DASHBOARD_SETTINGS_SERVER_TAB(),
      ]
    : DASHBOARD_SETTINGS_TABS()

export const dashboardSettingsTabItems = (
  tabs: DashboardSettingsTabEntry[],
): PageTabItem<DashboardSettingsTab>[] =>
  tabs.map((tab) => ({
    value: tab.id,
    label: tab.label,
    icon: tab.icon,
    href: dashboardSettingsPath(tab.id),
  }))

export const dashboardWorkspaceGroups = (tabs: DashboardSettingsTabEntry[]): ShellMenuGroup[] => [
  {
    id: 'settings',
    heading: m['dashboard.settingsTabs.workspaceGroups'](),
    actions: tabs.map((tab) => ({
      id: tab.id,
      label: tab.label,
      icon: tab.icon,
      href: dashboardSettingsPath(tab.id),
    })),
  },
]
