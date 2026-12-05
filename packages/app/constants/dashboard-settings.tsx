import type { DashboardSettingsBadgeDetail, DashboardSettingsConnection, DashboardSettingsConnectionStatuses, DashboardSettingsInvitation, DashboardSettingsInvoice, DashboardSettingsInvoiceStatuses, DashboardSettingsMember, DashboardSettingsRoleDetail, DashboardSettingsUsageGroup, DashboardSettingsUsageSender } from '@/types/interfaces/dashboard-settings'
import type { DashboardSettingsInvoiceStatus } from '@/types/types/dashboard-settings'
import {
  AddressBook,
  CalendarBlank,
  CalendarDots,
  Code,
  Crown,
  Database,
  Eye,
  Globe,
  HardDrives,
  Lightning,
  Megaphone,
  PaperPlaneTilt,
  ShieldCheck,
  Table,
  TrayArrowDown,
  User,
  UsersThree,
} from '@phosphor-icons/react'
import { DASHBOARD_ASSIGNABLE_ROLES, DASHBOARD_BILLING_INTERVALS, DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardAssignableRole, DashboardBillingInterval, DashboardMemberRole } from '@repo/api/types/types/dashboard-sets'
import { Badge } from '@repo/ui/components/badge'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import { MetaChip } from '@repo/ui/components/meta-chip'
import { Progress } from '@repo/ui/components/progress'
import { CODE_SAMPLE_LANGUAGES } from '@repo/ui/constants/code-samples'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { CodeSample } from '@repo/ui/types/interfaces/code-samples'
import type { CodeSampleLanguage } from '@repo/ui/types/types/code-samples'
import type { DataColumn, SegmentedTabItem } from '@repo/ui/types/types/ui'

export const dashboardSettingsCount = (value: number): string =>
  value.toLocaleString('en-US')

export const dashboardSettingsMoney = (dollars: number): string =>
  dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export const DASHBOARD_SETTINGS_USAGE_GROUPS: DashboardSettingsUsageGroup[] = [
  {
    id: 'email',
    title: 'Email',
    description: 'Counted over the current period. Every count goes back to zero at the reset.',
    meters: [
      {
        id: 'transactional',
        label: 'Transactional emails sent',
        plural: 'transactional emails',
        icon: PaperPlaneTilt,
        caption: 'Emails sent through the API, one request at a time.',
        resets: true,
      },
      {
        id: 'marketing',
        label: 'Marketing emails sent',
        plural: 'marketing emails',
        icon: Megaphone,
        caption: 'Emails that went out as broadcasts.',
        resets: true,
      },
      {
        id: 'received',
        label: 'Emails received',
        plural: 'received emails',
        icon: TrayArrowDown,
        caption: 'Mail that arrived at addresses on your domains.',
        resets: true,
      },
    ],
  },
  {
    id: 'workspace',
    title: 'Workspace',
    description: 'What the workspace holds right now. These do not reset.',
    meters: [
      {
        id: 'contacts',
        label: 'Contacts',
        plural: 'contacts',
        icon: AddressBook,
        caption: 'People across every audience.',
        resets: false,
      },
      {
        id: 'domains',
        label: 'Domains',
        plural: 'domains',
        icon: Globe,
        caption: 'Domains this workspace sends from.',
        resets: false,
      },
      {
        id: 'members',
        label: 'Team members',
        plural: 'seats',
        icon: UsersThree,
        caption: 'People in the workspace. An open invitation holds a seat too.',
        resets: false,
      },
    ],
  },
  {
    id: 'platform',
    title: 'Platform',
    description: 'Requests made with any API key, and the files kept for you.',
    meters: [
      {
        id: 'requests',
        label: 'API requests',
        plural: 'API requests',
        icon: Code,
        caption: 'Every call counts, including the ones that fail.',
        resets: true,
      },
      {
        id: 'storage',
        label: 'Storage',
        plural: 'storage',
        icon: HardDrives,
        caption: 'Attachments and received mail.',
        resets: false,
      },
    ],
  },
]

export const DASHBOARD_SETTINGS_USAGE_SENDER_COLUMNS: DataColumn<DashboardSettingsUsageSender>[] =
  [
    { id: 'domain', header: 'Domain', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.domain },
    {
      id: 'share',
      header: 'Share of sending',
      kind: DATA_CELL_KINDS.TEXT,
      hideBelow: DATA_HIDE_BELOWS.LG,
      cell: (row) => (
        <span className="flex items-center gap-2.5">
          <Progress
            value={row.share}
            size="sm"
            aria-label={`Share of sending from ${row.domain}`}
            className="w-24 shrink-0"
          />
          <span className="tabular-nums">{row.share.toFixed(1)}%</span>
        </span>
      ),
    },
    {
      id: 'sent',
      header: 'Sent',
      kind: DATA_CELL_KINDS.NUMBER,
      cell: (row) => dashboardSettingsCount(row.sent),
    },
    {
      id: 'delivered',
      header: 'Delivered',
      kind: DATA_CELL_KINDS.NUMBER,
      hideBelow: DATA_HIDE_BELOWS.SM,
      cell: (row) => row.delivered,
    },
    {
      id: 'bounced',
      header: 'Bounced',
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

export const DASHBOARD_SETTINGS_INTERVAL_ITEMS: SegmentedTabItem<DashboardBillingInterval>[] = [
  { value: DASHBOARD_BILLING_INTERVALS.MONTH, label: 'Monthly', icon: CalendarBlank },
  { value: DASHBOARD_BILLING_INTERVALS.YEAR, label: 'Yearly', icon: CalendarDots },
]

export const DASHBOARD_SETTINGS_INTERVAL_LABEL: string = 'Pay by the month or by the year'

export const DASHBOARD_SETTINGS_INTERVAL_WORDS: Record<DashboardBillingInterval, string> = {
  [DASHBOARD_BILLING_INTERVALS.MONTH]: 'month',
  [DASHBOARD_BILLING_INTERVALS.YEAR]: 'year',
}

export const DASHBOARD_SETTINGS_STOPS_LINE: string =
  'Sending stops when the emails of the month are used up.'

export const DASHBOARD_SETTINGS_NO_OFFERS: string = 'No other plan is sold this way.'

export const DASHBOARD_SETTINGS_USAGE_MARKETING_ID: string = 'marketing'

export const DASHBOARD_SETTINGS_FIELD_LABEL_CLASS: string =
  'text-foreground dark:text-foreground'

export const DASHBOARD_SETTINGS_ACTIONS_WIDTH: string = 'w-[52px]'

export const DASHBOARD_SETTINGS_INVOICE_STATUSES: DashboardSettingsInvoiceStatuses =
  {
    PAID: 'paid',
    DUE: 'due',
    REFUNDED: 'refunded',
  }

export const DASHBOARD_SETTINGS_INVOICE_STATUS_DETAILS: Record<
  DashboardSettingsInvoiceStatus,
  DashboardSettingsBadgeDetail
> = {
  [DASHBOARD_SETTINGS_INVOICE_STATUSES.PAID]: { label: 'Paid', variant: 'success' },
  [DASHBOARD_SETTINGS_INVOICE_STATUSES.DUE]: { label: 'Due', variant: 'warning' },
  [DASHBOARD_SETTINGS_INVOICE_STATUSES.REFUNDED]: {
    label: 'Refunded',
    variant: 'neutral',
  },
}

export const DASHBOARD_SETTINGS_INVOICE_COLUMNS: DataColumn<DashboardSettingsInvoice>[] =
  [
    { id: 'number', header: 'Invoice', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.number },
    {
      id: 'date',
      header: 'Date',
      kind: DATA_CELL_KINDS.DATE,
      hideBelow: DATA_HIDE_BELOWS.SM,
      cell: (row) => row.date,
    },
    {
      id: 'description',
      header: 'For',
      kind: DATA_CELL_KINDS.TEXT,
      hideBelow: DATA_HIDE_BELOWS.LG,
      cell: (row) => row.description,
    },
    {
      id: 'status',
      header: 'Status',
      kind: DATA_CELL_KINDS.BADGE,
      cell: (row) => (
        <Badge variant={DASHBOARD_SETTINGS_INVOICE_STATUS_DETAILS[row.status].variant}>
          {DASHBOARD_SETTINGS_INVOICE_STATUS_DETAILS[row.status].label}
        </Badge>
      ),
    },
    {
      id: 'amount',
      header: 'Amount',
      kind: DATA_CELL_KINDS.NUMBER,
      cell: (row) => dashboardSettingsMoney(row.amount),
    },
  ]

export const DASHBOARD_SETTINGS_ROLE_DETAILS: Record<
  DashboardMemberRole,
  DashboardSettingsRoleDetail
> = {
  [DASHBOARD_MEMBER_ROLES.OWNER]: {
    label: 'Owner',
    summary: 'Does everything, and is the only one who can close the workspace.',
    icon: Crown,
  },
  [DASHBOARD_MEMBER_ROLES.ADMIN]: {
    label: 'Admin',
    summary: 'Manages domains, API keys, webhooks, people and billing. Cannot close the workspace.',
    icon: ShieldCheck,
  },
  [DASHBOARD_MEMBER_ROLES.MEMBER]: {
    label: 'Member',
    summary: 'Sends email and edits templates, audiences and broadcasts. Reads logs and metrics.',
    icon: User,
  },
  [DASHBOARD_MEMBER_ROLES.VIEWER]: {
    label: 'Viewer',
    summary: 'Reads emails, logs and metrics. Changes nothing.',
    icon: Eye,
  },
}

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

export const DASHBOARD_SETTINGS_SEATS_UNKNOWN: string = 'People who can open this workspace.'

export const DASHBOARD_SETTINGS_MEMBER_COLUMNS: DataColumn<DashboardSettingsMember>[] =
  [
    {
      id: 'member',
      header: 'Member',
      kind: DATA_CELL_KINDS.PRIMARY,
      width: 'w-[30%]',
      cell: (row) => (
        <span className="flex min-w-0 items-center gap-2.5">
          <EntityAvatar id={row.id} name={row.name} className="size-7" />
          <span className="min-w-0 truncate">{row.name}</span>
          {row.you ? <MetaChip>You</MetaChip> : null}
        </span>
      ),
    },
    {
      id: 'email',
      header: 'Email',
      kind: DATA_CELL_KINDS.TEXT,
      hideBelow: DATA_HIDE_BELOWS.LG,
      cell: (row) => row.email,
    },
    {
      id: 'role',
      header: 'Role',
      kind: DATA_CELL_KINDS.BADGE,
      cell: (row) => (
        <Badge variant="neutral">
          {DASHBOARD_SETTINGS_ROLE_DETAILS[row.role].label}
        </Badge>
      ),
    },
    {
      id: 'joined',
      header: 'Joined',
      kind: DATA_CELL_KINDS.DATE,
      hideBelow: DATA_HIDE_BELOWS.SM,
      cell: (row) => row.joined,
    },
    {
      id: 'active',
      header: 'Last active',
      kind: DATA_CELL_KINDS.DATE,
      hideBelow: DATA_HIDE_BELOWS.XL,
      cell: (row) => row.active,
    },
  ]

export const DASHBOARD_SETTINGS_INVITATION_ACTIONS_WIDTH: string = 'w-[156px]'

export const DASHBOARD_SETTINGS_INVITATION_LINK_ACTIONS_WIDTH: string = 'w-[196px]'

export const DASHBOARD_SETTINGS_INVITATION_LINK_LABEL: string = 'Copy the invitation link'

export const DASHBOARD_SETTINGS_INVITATION_LINK_COPIED: string = 'Invitation link copied'

export const DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED: string = 'Link not copied'

export const DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED_DESCRIPTION: string =
  'The browser did not allow it. Try again from this page.'

export const DASHBOARD_SETTINGS_INVITATIONS_DESCRIPTION: string =
  'People who were invited and have not accepted yet.'

export const DASHBOARD_SETTINGS_INVITATIONS_LINK_DESCRIPTION: string =
  'People who were invited and have not accepted yet. Copy a link and send it yourself when no email reaches them.'

export const dashboardInvitationLinkCopied = (email: string, expires: string): string =>
  `Send it to ${email}. It lets them choose a password and join, until ${expires}.`

export const DASHBOARD_SETTINGS_INVITATION_RENEWED: string = 'Invitation renewed'

export const DASHBOARD_SETTINGS_INVITE_DESCRIPTION: string =
  'They get an email with a link that works for seven days.'

export const DASHBOARD_SETTINGS_INVITE_LINK_DESCRIPTION: string =
  'The invitation works for seven days. Copy its link from the list if no email reaches them.'

export const DASHBOARD_SETTINGS_SEE_LIMITS: string = 'See the limits'

export const dashboardInvitationRenewed = (email: string): string =>
  `The old link stopped working. Copy the new one and send it to ${email}.`

export const dashboardInvitationMade = (email: string, days: number): string =>
  `${email} has ${days} days to accept. Copy the link from the list if no email reaches them.`

export const DASHBOARD_SETTINGS_INVITATION_COLUMNS: DataColumn<DashboardSettingsInvitation>[] =
  [
    { id: 'email', header: 'Email', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.email },
    {
      id: 'role',
      header: 'Role',
      kind: DATA_CELL_KINDS.BADGE,
      hideBelow: DATA_HIDE_BELOWS.SM,
      cell: (row) => (
        <Badge variant="neutral">
          {DASHBOARD_SETTINGS_ROLE_DETAILS[row.role].label}
        </Badge>
      ),
    },
    {
      id: 'invitedBy',
      header: 'Invited by',
      kind: DATA_CELL_KINDS.TEXT,
      hideBelow: DATA_HIDE_BELOWS.XL,
      cell: (row) => row.invitedBy,
    },
    {
      id: 'sent',
      header: 'Sent',
      kind: DATA_CELL_KINDS.DATE,
      hideBelow: DATA_HIDE_BELOWS.LG,
      cell: (row) => row.sent,
    },
    {
      id: 'expires',
      header: 'Expires',
      kind: DATA_CELL_KINDS.DATE,
      hideBelow: DATA_HIDE_BELOWS.MD,
      cell: (row) => row.expires,
    },
  ]

export const DASHBOARD_SETTINGS_CONNECTION_STATUSES: DashboardSettingsConnectionStatuses =
  {
    DISCONNECTED: 'disconnected',
    CONNECTED: 'connected',
    PAUSED: 'paused',
  }

export const DASHBOARD_SETTINGS_CONNECTIONS: DashboardSettingsConnection[] = [
  {
    id: 'sign-in',
    name: 'Database sign-in emails',
    description:
      'Sends the confirmation, magic link and password reset emails of your database from your own domain.',
    icon: Database,
    status: DASHBOARD_SETTINGS_CONNECTION_STATUSES.CONNECTED,
  },
  {
    id: 'automations',
    name: 'No-code automations',
    description: 'Starts an email from a step in a workflow builder, with no code in between.',
    icon: Lightning,
    status: DASHBOARD_SETTINGS_CONNECTION_STATUSES.DISCONNECTED,
  },
  {
    id: 'warehouse',
    name: 'Data warehouse export',
    description:
      'Copies every delivery event to your warehouse each night, ready for your own reports.',
    icon: Table,
    status: DASHBOARD_SETTINGS_CONNECTION_STATUSES.PAUSED,
  },
]

export const DASHBOARD_SETTINGS_CLI_INSTALL: string = `curl -fsSL https://cli.example.com/install.sh | sh
mailer login
mailer emails send --to grace@example.com --subject "Welcome aboard"`

export const DASHBOARD_SETTINGS_SDK_SAMPLES: CodeSample[] = [
  {
    language: CODE_SAMPLE_LANGUAGES.TYPESCRIPT,
    code: `const { data, error } = await mail.emails.send({
  from: 'Acme <hello@mail.example.com>',
  to: ['grace@example.com'],
  subject: 'Welcome aboard',
  html: '<p>Your account is ready.</p>',
})`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.PYTHON,
    code: `email = mail.emails.send(
    from_="Acme <hello@mail.example.com>",
    to=["grace@example.com"],
    subject="Welcome aboard",
    html="<p>Your account is ready.</p>",
)`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.RUBY,
    code: `email = mail.emails.send(
  from: "Acme <hello@mail.example.com>",
  to: ["grace@example.com"],
  subject: "Welcome aboard",
  html: "<p>Your account is ready.</p>"
)`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.PHP,
    code: `$email = $mail->emails->send(
    from: 'Acme <hello@mail.example.com>',
    to: ['grace@example.com'],
    subject: 'Welcome aboard',
    html: '<p>Your account is ready.</p>',
);`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.GO,
    code: `email, err := mail.Emails.Send(ctx, map[string]any{
    "from":    "Acme <hello@mail.example.com>",
    "to":      []string{"grace@example.com"},
    "subject": "Welcome aboard",
    "html":    "<p>Your account is ready.</p>",
})`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.JAVA,
    code: `Map<String, Object> email = mail.emails().send(Map.of(
    "from", "Acme <hello@mail.example.com>",
    "to", List.of("grace@example.com"),
    "subject", "Welcome aboard",
    "html", "<p>Your account is ready.</p>"
));`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.CSHARP,
    code: `var email = await mail.Emails.SendAsync(new Dictionary<string, object>
{
    ["from"] = "Acme <hello@mail.example.com>",
    ["to"] = new[] { "grace@example.com" },
    ["subject"] = "Welcome aboard",
    ["html"] = "<p>Your account is ready.</p>",
});`,
  },
]

export const DASHBOARD_SETTINGS_SDK_DEFAULT: CodeSampleLanguage =
  CODE_SAMPLE_LANGUAGES.TYPESCRIPT
