import {
  ADMIN_DOMAIN_TABS,
  ADMIN_USER_TABS,
  ADMIN_VISIT_TABS,
  ADMIN_WORKSPACE_TABS,
} from '@/constants/admin-data'
import type {
  AdminDomainTab,
  AdminUserTab,
  AdminVisitTab,
  AdminWorkspaceTab,
} from '@/types/types/admin-sets'
import {
  Buildings,
  ChartLine,
  ClockCounterClockwise,
  CreditCard,
  CursorClick,
  EnvelopeOpen,
  ListChecks,
  Tray,
  DeviceMobile,
  Devices,
  EnvelopeSimple,
  Footprints,
  Gauge,
  GearSix,
  Globe,
  IdentificationCard,
  LinkSimple,
  MapPin,
  UsersThree,
  WifiHigh,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const ADMIN_USER_TAB_ITEMS: PageTabItem<AdminUserTab>[] = [
  {
    value: ADMIN_USER_TABS.WORKSPACES,
    label: () => m['admin.user.tabWorkspaces'](),
    icon: Buildings,
  },
  {
    value: ADMIN_USER_TABS.PROFILE,
    label: () => m['admin.user.tabProfile'](),
    icon: IdentificationCard,
  },
  { value: ADMIN_USER_TABS.SESSIONS, label: () => m['admin.user.tabSessions'](), icon: Devices },
  { value: ADMIN_USER_TABS.VISITS, label: () => m['admin.user.tabVisits'](), icon: Footprints },
  {
    value: ADMIN_USER_TABS.ACTIVITY,
    label: () => m['admin.user.tabActivity'](),
    icon: CursorClick,
  },
]

export const ADMIN_WORKSPACE_TAB_ITEMS: PageTabItem<AdminWorkspaceTab>[] = [
  { value: ADMIN_WORKSPACE_TABS.USAGE, label: () => m['admin.workspace.tabUsage'](), icon: Gauge },
  {
    value: ADMIN_WORKSPACE_TABS.MEMBERS,
    label: () => m['admin.workspace.tabMembers'](),
    icon: UsersThree,
  },
  {
    value: ADMIN_WORKSPACE_TABS.EMAILS,
    label: () => m['admin.workspace.tabEmails'](),
    icon: EnvelopeSimple,
  },
  {
    value: ADMIN_WORKSPACE_TABS.DOMAINS,
    label: () => m['admin.workspace.tabDomains'](),
    icon: Globe,
  },
  {
    value: ADMIN_WORKSPACE_TABS.SENDING,
    label: () => m['admin.workspace.tabSending'](),
    icon: ChartLine,
  },
  {
    value: ADMIN_WORKSPACE_TABS.BILLING,
    label: () => m['admin.workspace.tabBilling'](),
    icon: CreditCard,
  },
  {
    value: ADMIN_WORKSPACE_TABS.SETTINGS,
    label: () => m['admin.workspace.tabSettings'](),
    icon: GearSix,
  },
]

export const ADMIN_DOMAIN_TAB_ITEMS: PageTabItem<AdminDomainTab>[] = [
  {
    value: ADMIN_DOMAIN_TABS.RECORDS,
    label: () => m['admin.domain.tabRecords'](),
    icon: ListChecks,
  },
  { value: ADMIN_DOMAIN_TABS.MAILBOXES, label: () => m['admin.domain.tabMailboxes'](), icon: Tray },
  {
    value: ADMIN_DOMAIN_TABS.RECEIVED,
    label: () => m['admin.domain.tabReceived'](),
    icon: EnvelopeOpen,
  },
  { value: ADMIN_DOMAIN_TABS.SENDING, label: () => m['admin.domain.tabSending'](), icon: ChartLine },
  {
    value: ADMIN_DOMAIN_TABS.EVENTS,
    label: () => m['admin.domain.tabEvents'](),
    icon: ClockCounterClockwise,
  },
]

export const ADMIN_VISIT_TAB_ITEMS: PageTabItem<AdminVisitTab>[] = [
  { value: ADMIN_VISIT_TABS.PLACE, label: () => m['admin.visit.tabPlace'](), icon: MapPin },
  { value: ADMIN_VISIT_TABS.DEVICE, label: () => m['admin.visit.tabDevice'](), icon: DeviceMobile },
  { value: ADMIN_VISIT_TABS.SOURCE, label: () => m['admin.visit.tabSource'](), icon: LinkSimple },
  { value: ADMIN_VISIT_TABS.NETWORK, label: () => m['admin.visit.tabNetwork'](), icon: WifiHigh },
]
