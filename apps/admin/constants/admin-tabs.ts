import {
  ADMIN_DOMAIN_TABS,
  ADMIN_LETTER_TABS,
  ADMIN_SENDS_TABS,
  ADMIN_SEND_TABS,
  ADMIN_SYSTEM_MAIL_TABS,
  ADMIN_SYSTEM_MAILS_TABS,
  ADMIN_USER_TABS,
  ADMIN_VISITS_TABS,
  ADMIN_VISIT_TABS,
  ADMIN_WORKSPACE_TABS,
} from '@/constants/admin-data'
import type {
  AdminDomainTab,
  AdminLetterTab,
  AdminUserTab,
  AdminVisitTab,
  AdminVisitsTab,
  AdminSendTab,
  AdminSendsTab,
  AdminSystemMailTab,
  AdminSystemMailsTab,
  AdminWorkspaceTab,
} from '@/types/types/admin-sets'
import {
  Article,
  Buildings,
  CalendarDots,
  ChartBar,
  ChartLine,
  ClockCounterClockwise,
  Code,
  CreditCard,
  CursorClick,
  DeviceMobile,
  Devices,
  EnvelopeOpen,
  EnvelopeSimple,
  Eye,
  Footprints,
  Gauge,
  GearSix,
  Globe,
  IdentificationCard,
  Info,
  LinkSimple,
  ListBullets,
  ListChecks,
  MapPin,
  SlidersHorizontal,
  TextAlignLeft,
  Tray,
  UsersThree,
  WifiHigh,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const ADMIN_USER_TAB_ITEMS: PageTabItem<AdminUserTab>[] = [
  { value: ADMIN_USER_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: Info },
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
  { value: ADMIN_USER_TABS.MAIL, label: () => m['admin.nav.systemMails'](), icon: EnvelopeOpen },
]

export const ADMIN_WORKSPACE_TAB_ITEMS: PageTabItem<AdminWorkspaceTab>[] = [
  { value: ADMIN_WORKSPACE_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: Info },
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
    value: ADMIN_WORKSPACE_TABS.MAIL,
    label: () => m['admin.nav.systemMails'](),
    icon: EnvelopeOpen,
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
  { value: ADMIN_DOMAIN_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: Info },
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
  { value: ADMIN_VISIT_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: Info },
  { value: ADMIN_VISIT_TABS.PLACE, label: () => m['admin.visit.tabPlace'](), icon: MapPin },
  { value: ADMIN_VISIT_TABS.DEVICE, label: () => m['admin.visit.tabDevice'](), icon: DeviceMobile },
  { value: ADMIN_VISIT_TABS.SOURCE, label: () => m['admin.visit.tabSource'](), icon: LinkSimple },
  { value: ADMIN_VISIT_TABS.NETWORK, label: () => m['admin.visit.tabNetwork'](), icon: WifiHigh },
]

export const ADMIN_VISITS_TAB_ITEMS: PageTabItem<AdminVisitsTab>[] = [
  { value: ADMIN_VISITS_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: ChartBar },
  { value: ADMIN_VISITS_TABS.LIST, label: () => m['admin.visits.tabList'](), icon: ListBullets },
]

export const ADMIN_SENDS_TAB_ITEMS: PageTabItem<AdminSendsTab>[] = [
  { value: ADMIN_SENDS_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: ChartBar },
  { value: ADMIN_SENDS_TABS.LIST, label: () => m['admin.sends.tabList'](), icon: ListBullets },
]

export const ADMIN_SYSTEM_MAIL_TAB_ITEMS: PageTabItem<AdminSystemMailTab>[] = [
  { value: ADMIN_SYSTEM_MAIL_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: Info },
  { value: ADMIN_SYSTEM_MAIL_TABS.PREVIEW, label: () => m['admin.send.tabPreview'](), icon: Eye },
  { value: ADMIN_SYSTEM_MAIL_TABS.TEXT, label: () => m['admin.send.tabText'](), icon: TextAlignLeft },
  {
    value: ADMIN_SYSTEM_MAIL_TABS.EVENTS,
    label: () => m['admin.send.tabEvents'](),
    icon: ClockCounterClockwise,
  },
  {
    value: ADMIN_SYSTEM_MAIL_TABS.CLICKS,
    label: () => m['admin.systemMail.tabClicks'](),
    icon: CursorClick,
  },
  { value: ADMIN_SYSTEM_MAIL_TABS.JSON, label: () => m['admin.send.tabJson'](), icon: Code },
]

export const ADMIN_SYSTEM_MAILS_TAB_ITEMS: PageTabItem<AdminSystemMailsTab>[] = [
  {
    value: ADMIN_SYSTEM_MAILS_TABS.OVERVIEW,
    label: () => m['admin.tabs.overview'](),
    icon: ChartBar,
  },
  {
    value: ADMIN_SYSTEM_MAILS_TABS.EMAILS,
    label: () => m['admin.systemMails.tabEmails'](),
    icon: EnvelopeSimple,
  },
  {
    value: ADMIN_SYSTEM_MAILS_TABS.EVENTS,
    label: () => m['admin.send.tabEvents'](),
    icon: ClockCounterClockwise,
  },
  {
    value: ADMIN_SYSTEM_MAILS_TABS.LETTERS,
    label: () => m['admin.systemMails.tabLetters'](),
    icon: Article,
  },
  {
    value: ADMIN_SYSTEM_MAILS_TABS.SCHEDULED,
    label: () => m['admin.systemMails.tabScheduled'](),
    icon: CalendarDots,
  },
]

export const ADMIN_LETTER_TAB_ITEMS: PageTabItem<AdminLetterTab>[] = [
  { value: ADMIN_LETTER_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: Info },
  { value: ADMIN_LETTER_TABS.PREVIEW, label: () => m['admin.send.tabPreview'](), icon: Eye },
  { value: ADMIN_LETTER_TABS.TEXT, label: () => m['admin.send.tabText'](), icon: TextAlignLeft },
  {
    value: ADMIN_LETTER_TABS.EMAILS,
    label: () => m['admin.systemMails.tabEmails'](),
    icon: EnvelopeSimple,
  },
]

export const ADMIN_SEND_TAB_ITEMS: PageTabItem<AdminSendTab>[] = [
  { value: ADMIN_SEND_TABS.OVERVIEW, label: () => m['admin.tabs.overview'](), icon: Info },
  { value: ADMIN_SEND_TABS.PREVIEW, label: () => m['admin.send.tabPreview'](), icon: Eye },
  { value: ADMIN_SEND_TABS.TEXT, label: () => m['admin.send.tabText'](), icon: TextAlignLeft },
  {
    value: ADMIN_SEND_TABS.EVENTS,
    label: () => m['admin.send.tabEvents'](),
    icon: ClockCounterClockwise,
  },
  {
    value: ADMIN_SEND_TABS.DETAILS,
    label: () => m['admin.send.tabDetails'](),
    icon: SlidersHorizontal,
  },
  { value: ADMIN_SEND_TABS.JSON, label: () => m['admin.send.tabJson'](), icon: Code },
]
