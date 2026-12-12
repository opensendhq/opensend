import { DashboardSettingsBilling } from '@/components/dashboard/dashboard-settings-billing'
import { DashboardSettingsDocuments } from '@/components/dashboard/dashboard-settings-documents'
import { DashboardSettingsGeneral } from '@/components/dashboard/dashboard-settings-general'
import { DashboardSettingsImport } from '@/components/dashboard/dashboard-settings-import'
import { DashboardSettingsSecurity } from '@/components/dashboard/dashboard-settings-security'
import { DashboardSettingsIntegrations } from '@/components/dashboard/dashboard-settings-integrations'
import { DashboardSettingsServer } from '@/components/dashboard/dashboard-settings-server'
import { DashboardSettingsTeam } from '@/components/dashboard/dashboard-settings-team'
import { DashboardSettingsUnsubscribe } from '@/components/dashboard/dashboard-settings-unsubscribe'
import { DashboardSettingsUsage } from '@/components/dashboard/dashboard-settings-usage'
import {
  DASHBOARD_SETTINGS_TAB_IDS,
  dashboardSettingsPath,
} from '@/constants/dashboard'
import { DASHBOARD_SERVER_TAB_LABEL } from '@/constants/dashboard-server'
import { DASHBOARD_SECURITY_TAB_LABEL } from '@/constants/dashboard-two-factor'
import type { DashboardSettingsTabEntry } from '@/types/interfaces/dashboard'
import type { DashboardSettingsTab } from '@/types/types/dashboard'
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
import { m } from '@repo/messages/paraglide/messages'
import type { ShellMenuGroup } from '@repo/ui/types/interfaces/shell'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_SETTINGS_TABS = (): DashboardSettingsTabEntry[] => [
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.USAGE,
    label: m['dashboard.settingsTabs.settingsTabs.usage.label'](),
    icon: Gauge,
    Component: DashboardSettingsUsage,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.BILLING,
    label: m['dashboard.settingsTabs.settingsTabs.billing.label'](),
    icon: CreditCard,
    Component: DashboardSettingsBilling,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.TEAM,
    label: m['dashboard.settingsTabs.settingsTabs.team.label'](),
    icon: UsersThree,
    Component: DashboardSettingsTeam,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.SECURITY,
    label: DASHBOARD_SECURITY_TAB_LABEL(),
    icon: ShieldCheck,
    Component: DashboardSettingsSecurity,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS,
    label: m['dashboard.settingsTabs.settingsTabs.integrations.label'](),
    icon: Plugs,
    Component: DashboardSettingsIntegrations,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.UNSUBSCRIBE_PAGE,
    label: m['dashboard.settingsTabs.settingsTabs.unsubscribePage.label'](),
    icon: BellSlash,
    Component: DashboardSettingsUnsubscribe,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.IMPORT,
    label: m['dashboard.settingsTabs.settingsTabs.import.label'](),
    icon: DownloadSimple,
    Component: DashboardSettingsImport,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.DOCUMENTS,
    label: m['dashboard.settingsTabs.settingsTabs.documents.label'](),
    icon: Files,
    Component: DashboardSettingsDocuments,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.GENERAL,
    label: m['dashboard.settingsTabs.settingsTabs.general.label'](),
    icon: GearSix,
    Component: DashboardSettingsGeneral,
  },
]

export const DASHBOARD_SETTINGS_SERVER_TAB = (): DashboardSettingsTabEntry => ({
  id: DASHBOARD_SETTINGS_TAB_IDS.SERVER,
  label: DASHBOARD_SERVER_TAB_LABEL(),
  icon: HardDrives,
  Component: DashboardSettingsServer,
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
