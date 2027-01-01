import type {
  DashboardSettingsBadgeDetail,
  DashboardSettingsConnection,
  DashboardSettingsInvitation,
  DashboardSettingsInvoice,
  DashboardSettingsInvoiceStatuses,
  DashboardSettingsMember,
  DashboardSettingsUsageGroup,
  DashboardSettingsUsageSender,
} from '@/types/interfaces/dashboard-settings'
import {
  AddressBook,
  CalendarBlank,
  CalendarDots,
  Code,
  Database,
  Globe,
  HardDrives,
  Lightning,
  Megaphone,
  PaperPlaneTilt,
  Table,
  TrayArrowDown,
  UsersThree,
} from '@phosphor-icons/react'
import {
  DASHBOARD_ASSIGNABLE_ROLES,
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_PLAN_IDS,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_FEATURED_PLAN,
  DASHBOARD_PLANS,
  dashboardPlanMonthsFree,
} from '@repo/api/constants/dashboard-plans'
import type {
  DashboardAssignableRole,
  DashboardBillingInterval,
  DashboardMemberRole,
} from '@repo/api/types/types/dashboard-sets'
import type { DashboardPlanChoice } from '@/types/interfaces/dashboard-billing'
import type { DashboardSettingsInvoiceStatus } from '@/types/types/dashboard-settings'
import { DASHBOARD_SUPPORT_TOPICS } from '@repo/api/constants/dashboard-support'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-roles'
import type { DataColumn, SegmentedTabItem } from '@repo/ui/types/types/ui'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { DOCS_CONNECTIONS_SECTIONS } from '@/constants/docs-connections'
import { dashboardSettingsMoney } from '@/constants/dashboard-money'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import type { DocsConnectionsSection } from '@/types/types/docs'
import { siteContactPath } from '@/constants/site-contact-path'
import { SITE_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_PATHS } from '@repo/api/constants/docs-paths'
import { MetaChip } from '@repo/ui/components/meta-chip'
import { Progress } from '@repo/ui/components/progress'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { Badge } from '@repo/ui/components/badge'

export const dashboardSettingsCount = (value: number): string => value.toLocaleString('en-US')

export const DASHBOARD_SETTINGS_USAGE_GROUPS = (): DashboardSettingsUsageGroup[] => [
  {
    id: 'email',
    title: m['dashboard.settings.usageGroups.email.title'](),
    description: m['dashboard.settings.usageGroups.email.description'](),
    meters: [
      {
        id: 'transactional',
        label: m['dashboard.settings.usageGroups.email.meters.transactional.label'](),
        plural: m['dashboard.settings.usageGroups.email.meters.transactional.plural'](),
        icon: PaperPlaneTilt,
        caption: m['dashboard.settings.usageGroups.email.meters.transactional.caption'](),
        resets: true,
      },
      {
        id: 'marketing',
        label: m['dashboard.settings.usageGroups.email.meters.marketing.label'](),
        plural: m['dashboard.settings.usageGroups.email.meters.marketing.plural'](),
        icon: Megaphone,
        caption: m['dashboard.settings.usageGroups.email.meters.marketing.caption'](),
        resets: true,
      },
      {
        id: 'received',
        label: m['dashboard.settings.usageGroups.email.meters.received.label'](),
        plural: m['dashboard.settings.usageGroups.email.meters.received.plural'](),
        icon: TrayArrowDown,
        caption: m['dashboard.settings.usageGroups.email.meters.received.caption'](),
        resets: true,
      },
    ],
  },
  {
    id: 'workspace',
    title: m['dashboard.settings.usageGroups.workspace.title'](),
    description: m['dashboard.settings.usageGroups.workspace.description'](),
    meters: [
      {
        id: 'contacts',
        label: m['dashboard.settings.usageGroups.workspace.meters.contacts.label'](),
        plural: m['dashboard.settings.usageGroups.workspace.meters.contacts.plural'](),
        icon: AddressBook,
        caption: m['dashboard.settings.usageGroups.workspace.meters.contacts.caption'](),
        resets: false,
      },
      {
        id: 'domains',
        label: m['dashboard.settings.usageGroups.workspace.meters.domains.label'](),
        plural: m['dashboard.settings.usageGroups.workspace.meters.domains.plural'](),
        singular: m['dashboard.settings.usageGroups.workspace.meters.domains.singular'](),
        icon: Globe,
        caption: m['dashboard.settings.usageGroups.workspace.meters.domains.caption'](),
        resets: false,
      },
      {
        id: 'members',
        label: m['dashboard.settings.usageGroups.workspace.meters.members.label'](),
        plural: m['dashboard.settings.usageGroups.workspace.meters.members.plural'](),
        singular: m['dashboard.settings.usageGroups.workspace.meters.members.singular'](),
        icon: UsersThree,
        caption: m['dashboard.settings.usageGroups.workspace.meters.members.caption'](),
        resets: false,
      },
    ],
  },
  {
    id: 'platform',
    title: m['dashboard.settings.usageGroups.platform.title'](),
    description: m['dashboard.settings.usageGroups.platform.description'](),
    meters: [
      {
        id: 'requests',
        label: m['dashboard.settings.usageGroups.platform.meters.requests.label'](),
        plural: m['dashboard.settings.usageGroups.platform.meters.requests.plural'](),
        icon: Code,
        caption: m['dashboard.settings.usageGroups.platform.meters.requests.caption'](),
        resets: true,
      },
      {
        id: 'storage',
        label: m['dashboard.settings.usageGroups.platform.meters.storage.label'](),
        plural: m['dashboard.settings.usageGroups.platform.meters.storage.plural'](),
        icon: HardDrives,
        caption: m['dashboard.settings.usageGroups.platform.meters.storage.caption'](),
        resets: false,
      },
    ],
  },
]

export const DASHBOARD_SETTINGS_USAGE_SKELETON_CLASS: string = 'h-48 w-full rounded-xl'

export const DASHBOARD_SETTINGS_USAGE_SENDER_COLUMNS =
  (): DataColumn<DashboardSettingsUsageSender>[] => [
    {
      id: 'domain',
      header: m['dashboard.settings.usageSenderColumns.domain.header'](),
      kind: DATA_CELL_KINDS.PRIMARY,
      cell: (row) => row.domain,
    },
    {
      id: 'share',
      header: m['dashboard.settings.usageSenderColumns.share.header'](),
      kind: DATA_CELL_KINDS.TEXT,
      hideBelow: DATA_HIDE_BELOWS.LG,
      cell: (row) => (
        <span className="flex items-center gap-2.5">
          <Progress
            value={row.share}
            size="sm"
            aria-label={m['dashboard.settings.usageSenderColumns.share.cell']({
              domain: row.domain,
            })}
            className="w-24 shrink-0"
          />
          <span className="tabular-nums">{row.share.toFixed(1)}%</span>
        </span>
      ),
    },
    {
      id: 'sent',
      header: m['dashboard.settings.usageSenderColumns.sent.header'](),
      kind: DATA_CELL_KINDS.NUMBER,
      cell: (row) => dashboardSettingsCount(row.sent),
    },
    {
      id: 'delivered',
      header: m['dashboard.settings.usageSenderColumns.delivered.header'](),
      kind: DATA_CELL_KINDS.NUMBER,
      hideBelow: DATA_HIDE_BELOWS.SM,
      cell: (row) => row.delivered,
    },
    {
      id: 'bounced',
      header: m['dashboard.settings.usageSenderColumns.bounced.header'](),
      kind: DATA_CELL_KINDS.NUMBER,
      hideBelow: DATA_HIDE_BELOWS.XL,
      cell: (row) => row.bounced,
    },
  ]

export const DASHBOARD_SETTINGS_USAGE_TICK: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
}

export const DASHBOARD_SETTINGS_USAGE_DAY_LABEL: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
}

export const DASHBOARD_SETTINGS_USAGE_SENT_IDS: string[] = ['transactional', 'marketing']

const yearlyLabel = (): string => {
  const months = dashboardPlanMonthsFree(DASHBOARD_PLANS[DASHBOARD_FEATURED_PLAN])
  return months > 0 && Number.isInteger(months)
    ? m['dashboard.settings.intervalItems.year.saving']({ months })
    : m['dashboard.settings.intervalItems.year.label']()
}

export const DASHBOARD_SETTINGS_INTERVAL_ITEMS =
  (): SegmentedTabItem<DashboardBillingInterval>[] => [
    {
      value: DASHBOARD_BILLING_INTERVALS.YEAR,
      label: yearlyLabel(),
      icon: CalendarDots,
    },
    {
      value: DASHBOARD_BILLING_INTERVALS.MONTH,
      label: m['dashboard.settings.intervalItems.month.label'](),
      icon: CalendarBlank,
    },
  ]

export const DASHBOARD_SETTINGS_INTERVAL_LABEL = (): string =>
  m['dashboard.settings.intervalLabel']()

export const DASHBOARD_SETTINGS_INTERVAL_WORDS: Record<DashboardBillingInterval, () => string> = {
  [DASHBOARD_BILLING_INTERVALS.MONTH]: () => m['dashboard.settings.intervalWords.month'](),
  [DASHBOARD_BILLING_INTERVALS.YEAR]: () => m['dashboard.settings.intervalWords.year'](),
}

export const DASHBOARD_SETTINGS_STOPS_LINE = (): string => m['dashboard.settings.stopsLine']()

export const DASHBOARD_SETTINGS_NO_OFFERS = (): string => m['dashboard.settings.noOffers']()

export const DASHBOARD_PLAN_OVERDUE_KEY: string = 'errors.dashboard.planOverdue'

export const DASHBOARD_PLAN_LEAVING: DashboardPlanChoice = {
  planId: DASHBOARD_PLAN_IDS.FREE,
  interval: DASHBOARD_BILLING_INTERVALS.MONTH,
}

export const DASHBOARD_SETTINGS_USAGE_MARKETING_ID: string = 'marketing'

export const DASHBOARD_SETTINGS_FIELD_LABEL_CLASS: string = 'text-foreground dark:text-foreground'

export const DASHBOARD_SETTINGS_ACTIONS_WIDTH: string = 'w-[52px]'

export const DASHBOARD_SETTINGS_INVOICE_STATUSES: DashboardSettingsInvoiceStatuses = {
  PAID: 'paid',
  DUE: 'due',
}

export const DASHBOARD_SETTINGS_INVOICE_STATUS_DETAILS: Record<
  DashboardSettingsInvoiceStatus,
  DashboardSettingsBadgeDetail
> = {
  [DASHBOARD_SETTINGS_INVOICE_STATUSES.PAID]: {
    label: () => m['dashboard.settings.invoiceStatusDetails.paid.label'](),
    variant: 'success',
  },
  [DASHBOARD_SETTINGS_INVOICE_STATUSES.DUE]: {
    label: () => m['dashboard.settings.invoiceStatusDetails.due.label'](),
    variant: 'warning',
  },
}

export const DASHBOARD_SETTINGS_INVOICE_COLUMNS = (): DataColumn<DashboardSettingsInvoice>[] => [
  {
    id: 'number',
    header: m['dashboard.settings.invoiceColumns.number.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.number,
  },
  {
    id: 'date',
    header: m['dashboard.settings.invoiceColumns.date.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.date,
  },
  {
    id: 'description',
    header: m['dashboard.settings.invoiceColumns.description.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.description,
  },
  {
    id: 'status',
    header: m['dashboard.settings.invoiceColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_SETTINGS_INVOICE_STATUS_DETAILS[row.status].variant}>
        {DASHBOARD_SETTINGS_INVOICE_STATUS_DETAILS[row.status].label()}
      </Badge>
    ),
  },
  {
    id: 'amount',
    header: m['dashboard.settings.invoiceColumns.amount.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => dashboardSettingsMoney(row.amount),
  },
]

export const DASHBOARD_SETTINGS_ROLE_ORDER: DashboardMemberRole[] = [
  DASHBOARD_MEMBER_ROLES.OWNER,
  DASHBOARD_MEMBER_ROLES.ADMIN,
  DASHBOARD_MEMBER_ROLES.MEMBER,
  DASHBOARD_MEMBER_ROLES.VIEWER,
]

export const DASHBOARD_SETTINGS_ASSIGNABLE_ROLES: DashboardAssignableRole[] = valuesOf(
  DASHBOARD_ASSIGNABLE_ROLES,
)

export const DASHBOARD_SETTINGS_DEFAULT_ROLE: DashboardAssignableRole =
  DASHBOARD_ASSIGNABLE_ROLES.MEMBER

export const DASHBOARD_SETTINGS_INVITATION_DAYS: number = 7

export const DASHBOARD_SETTINGS_ENTERPRISE_HREF: string = `${SITE_SURFACE_ORIGIN}${siteContactPath(DASHBOARD_SUPPORT_TOPICS.SALES)}`

export const DASHBOARD_SETTINGS_SEATS_UNKNOWN = (): string => m['dashboard.settings.seatsUnknown']()

export const DASHBOARD_SETTINGS_MEMBER_COLUMNS = (): DataColumn<DashboardSettingsMember>[] => [
  {
    id: 'member',
    header: m['dashboard.settings.memberColumns.member.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-[30%]',
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <EntityAvatar id={row.id} name={row.name} className="size-7" />
        <span className="min-w-0 truncate">{row.name}</span>
        {row.you ? <MetaChip>{m['dashboard.settings.you']()}</MetaChip> : null}
      </span>
    ),
  },
  {
    id: 'email',
    header: m['dashboard.settings.memberColumns.email.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.email,
  },
  {
    id: 'role',
    header: m['dashboard.settings.memberColumns.role.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant="neutral">{DASHBOARD_SETTINGS_ROLE_DETAILS[row.role].label()}</Badge>
    ),
  },
  {
    id: 'joined',
    header: m['dashboard.settings.memberColumns.joined.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.joined,
  },
  {
    id: 'active',
    header: m['dashboard.settings.memberColumns.active.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.active,
  },
]

export const DASHBOARD_SETTINGS_INVITATION_ACTIONS_WIDTH: string = 'w-[52px]'

export const DASHBOARD_SETTINGS_INVITATION_LINK_ACTIONS_WIDTH: string = 'w-[96px]'

export const DASHBOARD_SETTINGS_INVITATION_LINK_LABEL = (): string =>
  m['dashboard.settings.invitationLinkLabel']()

export const DASHBOARD_SETTINGS_INVITATION_LINK_COPIED = (): string =>
  m['dashboard.settings.invitationLinkCopied']()

export const DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED = (): string =>
  m['dashboard.settings.invitationLinkNotCopied']()

export const DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED_DESCRIPTION = (): string =>
  m['dashboard.settings.invitationLinkNotCopiedDescription']()

export const DASHBOARD_SETTINGS_INVITATIONS_DESCRIPTION = (): string =>
  m['dashboard.settings.invitationsDescription']()

export const DASHBOARD_SETTINGS_INVITATIONS_LINK_DESCRIPTION = (): string =>
  m['dashboard.settings.invitationsLinkDescription']()

export const dashboardInvitationLinkCopied = (email: string, expires: string): string =>
  m['dashboard.settings.invitationLinkCopiedDescription']({ email, expires })

export const DASHBOARD_SETTINGS_INVITATION_RENEWED = (): string =>
  m['dashboard.settings.invitationRenewed']()

export const DASHBOARD_SETTINGS_INVITE_DESCRIPTION = (): string =>
  m['dashboard.settings.inviteDescription']()

export const DASHBOARD_SETTINGS_INVITE_LINK_DESCRIPTION = (): string =>
  m['dashboard.settings.inviteLinkDescription']()

export const dashboardInvitationRenewed = (email: string): string =>
  m['dashboard.settings.invitationRenewedDescription']({ email })

export const dashboardInvitationLinkAt = (email: string, days: number): string =>
  m['dashboard.settings.invitationLinkAt']({ email, days })

export const dashboardInvitationMade = (email: string, days: number): string =>
  m['dashboard.settings.invitationMade']({ email, days })

export const DASHBOARD_SETTINGS_INVITATION_COLUMNS =
  (): DataColumn<DashboardSettingsInvitation>[] => [
    {
      id: 'email',
      header: m['dashboard.settings.invitationColumns.email.header'](),
      kind: DATA_CELL_KINDS.PRIMARY,
      cell: (row) => row.email,
    },
    {
      id: 'role',
      header: m['dashboard.settings.invitationColumns.role.header'](),
      kind: DATA_CELL_KINDS.BADGE,
      hideBelow: DATA_HIDE_BELOWS.SM,
      cell: (row) => (
        <Badge variant="neutral">{DASHBOARD_SETTINGS_ROLE_DETAILS[row.role].label()}</Badge>
      ),
    },
    {
      id: 'invitedBy',
      header: m['dashboard.settings.invitationColumns.invitedBy.header'](),
      kind: DATA_CELL_KINDS.TEXT,
      hideBelow: DATA_HIDE_BELOWS.XL,
      cell: (row) => row.invitedBy,
    },
    {
      id: 'sent',
      header: m['dashboard.settings.invitationColumns.sent.header'](),
      kind: DATA_CELL_KINDS.DATE,
      hideBelow: DATA_HIDE_BELOWS.LG,
      cell: (row) => row.sent,
    },
    {
      id: 'expires',
      header: m['dashboard.settings.invitationColumns.expires.header'](),
      kind: DATA_CELL_KINDS.DATE,
      hideBelow: DATA_HIDE_BELOWS.MD,
      cell: (row) => row.expires,
    },
  ]

const connectionGuide = (section: DocsConnectionsSection): string =>
  `${SITE_SURFACE_ORIGIN}${DOCS_PATHS.CONNECTIONS}#${section}`

export const DASHBOARD_SETTINGS_CONNECTIONS: DashboardSettingsConnection[] = [
  {
    id: 'sign-in',
    name: () => m['dashboard.settings.connections.signIn.name'](),
    description: () => m['dashboard.settings.connections.signIn.description'](),
    icon: Database,
    guide: connectionGuide(DOCS_CONNECTIONS_SECTIONS.SIGN_IN_EMAILS),
  },
  {
    id: 'automations',
    name: () => m['dashboard.settings.connections.automations.name'](),
    description: () => m['dashboard.settings.connections.automations.description'](),
    icon: Lightning,
    guide: connectionGuide(DOCS_CONNECTIONS_SECTIONS.NO_CODE),
  },
  {
    id: 'warehouse',
    name: () => m['dashboard.settings.connections.warehouse.name'](),
    description: () => m['dashboard.settings.connections.warehouse.description'](),
    icon: Table,
    guide: connectionGuide(DOCS_CONNECTIONS_SECTIONS.WAREHOUSE),
  },
]

export const DASHBOARD_SETTINGS_CONNECTION_GUIDE = (): string =>
  m['dashboard.settings.connectionGuide']()

export const dashboardSettingsConnectionGuideLabel = (name: string): string =>
  m['dashboard.settings.connectionGuideLabel']({ name })

export const DASHBOARD_SETTINGS_SDK_INSTALL: string = `npm install ${DOCS_FACTS.sdk.package}`

export const DASHBOARD_SETTINGS_SDK_INSTALL_CAPTION = (): string =>
  m['dashboard.settings.sdkInstallCaption']()

export const DASHBOARD_SETTINGS_SDK_INSTALL_COPY = (): string =>
  m['dashboard.settings.sdkInstallCopy']()

export const DASHBOARD_SETTINGS_SMTP_ON = (): string => m['dashboard.settings.smtpOn']()

export const DASHBOARD_SETTINGS_SMTP_OFF = (): string => m['dashboard.settings.smtpOff']()

export const dashboardSettingsCliCommands = (published: boolean): string =>
  [
    ...(published ? [`npm install --global ${DOCS_FACTS.cli.package}`] : []),
    `${DOCS_FACTS.cli.bin} login`,
    `${DOCS_FACTS.cli.bin} emails send --from "Acme <hello@mail.example.com>" --to grace@example.com --subject "Welcome aboard" --text "Your account is ready."`,
  ].join('\n')
