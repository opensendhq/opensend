import {
  ArrowLeft,
  BellSlash,
  ChartBar,
  Code,
  CreditCard,
  DownloadSimple,
  EnvelopeSimple,
  Files,
  Gauge,
  GearSix,
  HardDrives,
  IdentificationBadge,
  PaperPlaneTilt,
  Plugs,
  Receipt,
  ShieldCheck,
  Stack,
  UserPlus,
  UsersThree,
} from '@phosphor-icons/react'
import {
  DASHBOARD_SERVER_TAB_LABEL,
  DASHBOARD_SECURITY_TAB_LABEL,
} from '@/constants/dashboard-settings-labels'
import {
  DASHBOARD_SETTINGS_TAB_IDS,
  DASHBOARD_SETTINGS_VIEW_IDS,
  dashboardSettingsPath,
} from '@/constants/dashboard'
import type {
  DashboardSettingsTabEntry,
  DashboardSettingsViewEntry,
} from '@/types/interfaces/dashboard'
import type { ShellMenuGroup, ShellNavGroupData } from '@repo/ui/types/interfaces/shell'
import type { DashboardSettingsTab, DashboardSettingsView } from '@/types/types/dashboard'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SETTINGS_USAGE_VIEWS = (): DashboardSettingsViewEntry[] => [
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.LIMITS,
    label: m['dashboard.settingsTabs.views.limits'](),
    description: m['dashboard.settingsTabs.viewDescriptions.usage.limits'](),
    icon: Gauge,
  },
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.SENDING,
    label: m['dashboard.settingsTabs.views.sending'](),
    description: m['dashboard.settingsTabs.viewDescriptions.usage.sending'](),
    icon: ChartBar,
  },
]

export const DASHBOARD_SETTINGS_BILLING_VIEWS = (): DashboardSettingsViewEntry[] => [
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.PLAN,
    label: m['dashboard.settingsTabs.views.plan'](),
    description: m['dashboard.settingsTabs.viewDescriptions.billing.plan'](),
    icon: Stack,
  },
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.PAYMENTS,
    label: m['dashboard.settingsTabs.views.payments'](),
    description: m['dashboard.settingsTabs.viewDescriptions.billing.payments'](),
    icon: Receipt,
  },
]

export const DASHBOARD_SETTINGS_TEAM_VIEWS = (): DashboardSettingsViewEntry[] => [
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.MEMBERS,
    label: m['dashboard.settingsTabs.views.members'](),
    description: m['dashboard.settingsTabs.viewDescriptions.team.members'](),
    icon: UsersThree,
  },
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.ROLES,
    label: m['dashboard.settingsTabs.views.roles'](),
    description: m['dashboard.settingsTabs.viewDescriptions.team.roles'](),
    icon: IdentificationBadge,
  },
]

export const DASHBOARD_SETTINGS_INTEGRATION_VIEWS = (): DashboardSettingsViewEntry[] => [
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.MAIL,
    label: m['dashboard.settingsTabs.views.mail'](),
    description: m['dashboard.settingsTabs.viewDescriptions.integrations.mail'](),
    icon: EnvelopeSimple,
  },
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.DEVELOPERS,
    label: m['dashboard.settingsTabs.views.developers'](),
    description: m['dashboard.settingsTabs.viewDescriptions.integrations.developers'](),
    icon: Code,
  },
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.CONNECTIONS,
    label: m['dashboard.settingsTabs.views.connections'](),
    description: m['dashboard.settingsTabs.viewDescriptions.integrations.connections'](),
    icon: Plugs,
  },
]

export const DASHBOARD_SETTINGS_SERVER_VIEWS = (): DashboardSettingsViewEntry[] => [
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.SENDING,
    label: m['dashboard.settingsTabs.views.sending'](),
    description: m['dashboard.settingsTabs.viewDescriptions.server.sending'](),
    icon: PaperPlaneTilt,
  },
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.LIMITS,
    label: m['dashboard.settingsTabs.views.limits'](),
    description: m['dashboard.settingsTabs.viewDescriptions.server.limits'](),
    icon: Gauge,
  },
  {
    id: DASHBOARD_SETTINGS_VIEW_IDS.SIGN_UPS,
    label: m['dashboard.settingsTabs.views.signUps'](),
    description: m['dashboard.settingsTabs.viewDescriptions.server.signUps'](),
    icon: UserPlus,
  },
]

export const DASHBOARD_SETTINGS_TABS = (): DashboardSettingsTabEntry[] => [
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.USAGE,
    label: m['dashboard.settingsTabs.settingsTabs.usage.label'](),
    icon: Gauge,
    views: DASHBOARD_SETTINGS_USAGE_VIEWS(),
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.BILLING,
    label: m['dashboard.settingsTabs.settingsTabs.billing.label'](),
    icon: CreditCard,
    views: DASHBOARD_SETTINGS_BILLING_VIEWS(),
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.TEAM,
    label: m['dashboard.settingsTabs.settingsTabs.team.label'](),
    icon: UsersThree,
    views: DASHBOARD_SETTINGS_TEAM_VIEWS(),
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.SECURITY,
    label: DASHBOARD_SECURITY_TAB_LABEL(),
    description: m['dashboard.settingsTabs.settingsTabs.security.description'](),
    icon: ShieldCheck,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS,
    label: m['dashboard.settingsTabs.settingsTabs.integrations.label'](),
    icon: Plugs,
    views: DASHBOARD_SETTINGS_INTEGRATION_VIEWS(),
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.UNSUBSCRIBE_PAGE,
    label: m['dashboard.settingsTabs.settingsTabs.unsubscribePage.label'](),
    description: m['dashboard.settingsTabs.settingsTabs.unsubscribePage.description'](),
    icon: BellSlash,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.IMPORT,
    label: m['dashboard.settingsTabs.settingsTabs.import.label'](),
    description: m['dashboard.settingsTabs.settingsTabs.import.description'](),
    icon: DownloadSimple,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.DOCUMENTS,
    label: m['dashboard.settingsTabs.settingsTabs.documents.label'](),
    description: m['dashboard.settingsTabs.settingsTabs.documents.description'](),
    icon: Files,
  },
  {
    id: DASHBOARD_SETTINGS_TAB_IDS.GENERAL,
    label: m['dashboard.settingsTabs.settingsTabs.general.label'](),
    description: m['dashboard.settingsTabs.settingsTabs.general.description'](),
    icon: GearSix,
  },
]

export const DASHBOARD_SETTINGS_SERVER_TAB = (): DashboardSettingsTabEntry => ({
  id: DASHBOARD_SETTINGS_TAB_IDS.SERVER,
  label: DASHBOARD_SERVER_TAB_LABEL(),
  icon: HardDrives,
  views: DASHBOARD_SETTINGS_SERVER_VIEWS(),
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

export const DASHBOARD_SETTINGS_EVERY_TAB = (): DashboardSettingsTabEntry[] => [
  ...DASHBOARD_SETTINGS_TABS(),
  DASHBOARD_SETTINGS_SERVER_TAB(),
]

export const dashboardSettingsTabOf = (
  id: DashboardSettingsTab,
): DashboardSettingsTabEntry | undefined =>
  DASHBOARD_SETTINGS_EVERY_TAB().find((tab) => tab.id === id)

export const dashboardSettingsViewItems = ({
  id,
  views = [],
}: DashboardSettingsTabEntry): PageTabItem<DashboardSettingsView>[] =>
  views.map((view, index) => ({
    value: view.id,
    label: view.label,
    icon: view.icon,
    href: dashboardSettingsPath(id, index === 0 ? undefined : view.id),
  }))

export const DASHBOARD_SETTINGS_BACK_ID: string = 'back'

export const dashboardSettingsNav = (
  tabs: DashboardSettingsTabEntry[],
  back: string,
  shown?: DashboardSettingsTab | null,
): ShellNavGroupData[] => [
  {
    id: DASHBOARD_SETTINGS_BACK_ID,
    items: [
      {
        id: DASHBOARD_SETTINGS_BACK_ID,
        label: m['dashboard.settingsTabs.back'](),
        icon: ArrowLeft,
        href: back,
      },
    ],
  },
  {
    id: 'settings',
    label: m['dashboard.settingsTabs.workspaceGroups'](),
    items: tabs.map((tab) => ({
      id: tab.id,
      label: tab.label,
      icon: tab.icon,
      href: dashboardSettingsPath(tab.id),
      current: tab.id === shown || undefined,
    })),
  },
]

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
