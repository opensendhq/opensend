import { DashboardRecordValue } from '@/components/dashboard/dashboard-record-value'
import { DashboardSender } from '@/components/dashboard/dashboard-sender'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { DesignSystemDashboardScreen, DashboardDomainItem, DashboardKey, DashboardLog, DashboardPanels, DashboardReceivedRow, DashboardRecord, DashboardScreens, DashboardSettingsTabs, DashboardSettingsViews } from '@/types/interfaces/dashboard'
import type { DashboardAppPath, DashboardScreen, DashboardSettingsTab, DashboardSettingsView } from '@/types/types/dashboard'
import { BookOpenText, ChartLine, EnvelopeSimple, Globe, Key, Layout, Lightning, ListMagnifyingGlass, Megaphone, Plus, Pulse, SignOut, Tray, TreeStructure, UserCircle, UsersThree, WebhooksLogo } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { STATUS_PAGE_HREF } from '@repo/ui/constants/urls'
import { SITE_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { Badge } from '@repo/ui/components/badge'
import { MethodTag } from '@repo/ui/components/method-tag'
import { ICON_TILE_SIZES, TIMELINE_TONES } from '@repo/ui/constants/shell'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { BreadcrumbItem, CommandMenuSection, PropertyListItem, ShellMenuAction, ShellNavGroupData, ShellUser, ShellWorkspace, TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import type { IconTileSize, TimelineTone } from '@repo/ui/types/types/shell'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DASHBOARD_SCREENS: DashboardScreens = {
  EMAILS: 'emails',
  EMAIL: 'email',
  INBOXES: 'inboxes',
  INBOX: 'inbox',
  THREAD: 'thread',
  DRAFT: 'draft',
  BROADCASTS: 'broadcasts',
  AUDIENCES: 'audiences',
  TEMPLATES: 'templates',
  AUTOMATIONS: 'automations',
  AUTOMATION: 'automation',
  EVENTS: 'events',
  DOMAINS: 'domains',
  DOMAIN: 'domain',
  API_KEYS: 'api-keys',
  WEBHOOKS: 'webhooks',
  LOGS: 'logs',
  METRICS: 'metrics',
  SETTINGS: 'settings',
  PROFILE: 'profile',
  RECEIVED: 'received',
  SUPPRESSED: 'suppressed',
  RECEIVED_EMAIL: 'received-email',
  AUDIENCE: 'audience',
  TEMPLATE: 'template',
  BROADCAST: 'broadcast',
  LOG: 'log',
}

export const DASHBOARD_DEFAULT_SCREEN: DashboardScreen =
  DASHBOARD_SCREENS.EMAILS

export const DASHBOARD_SCREEN_PATHS: Record<DashboardScreen, DashboardAppPath> = {
  [DASHBOARD_SCREENS.EMAILS]: APP_PATHS.DASHBOARD_EMAILS,
  [DASHBOARD_SCREENS.EMAIL]: APP_PATHS.DASHBOARD_EMAIL,
  [DASHBOARD_SCREENS.INBOXES]: APP_PATHS.DASHBOARD_INBOXES,
  [DASHBOARD_SCREENS.INBOX]: APP_PATHS.DASHBOARD_INBOX,
  [DASHBOARD_SCREENS.THREAD]: APP_PATHS.DASHBOARD_THREAD,
  [DASHBOARD_SCREENS.DRAFT]: APP_PATHS.DASHBOARD_DRAFT,
  [DASHBOARD_SCREENS.BROADCASTS]: APP_PATHS.DASHBOARD_BROADCASTS,
  [DASHBOARD_SCREENS.AUDIENCES]: APP_PATHS.DASHBOARD_AUDIENCES,
  [DASHBOARD_SCREENS.TEMPLATES]: APP_PATHS.DASHBOARD_TEMPLATES,
  [DASHBOARD_SCREENS.AUTOMATIONS]: APP_PATHS.DASHBOARD_AUTOMATIONS,
  [DASHBOARD_SCREENS.AUTOMATION]: APP_PATHS.DASHBOARD_AUTOMATION,
  [DASHBOARD_SCREENS.EVENTS]: APP_PATHS.DASHBOARD_EVENTS,
  [DASHBOARD_SCREENS.DOMAINS]: APP_PATHS.DASHBOARD_DOMAINS,
  [DASHBOARD_SCREENS.DOMAIN]: APP_PATHS.DASHBOARD_DOMAIN,
  [DASHBOARD_SCREENS.API_KEYS]: APP_PATHS.DASHBOARD_API_KEYS,
  [DASHBOARD_SCREENS.WEBHOOKS]: APP_PATHS.DASHBOARD_WEBHOOKS,
  [DASHBOARD_SCREENS.LOGS]: APP_PATHS.DASHBOARD_LOGS,
  [DASHBOARD_SCREENS.METRICS]: APP_PATHS.DASHBOARD_METRICS,
  [DASHBOARD_SCREENS.SETTINGS]: APP_PATHS.DASHBOARD_SETTINGS,
  [DASHBOARD_SCREENS.PROFILE]: APP_PATHS.DASHBOARD_PROFILE,
  [DASHBOARD_SCREENS.RECEIVED]: APP_PATHS.DASHBOARD_RECEIVED,
  [DASHBOARD_SCREENS.SUPPRESSED]: APP_PATHS.DASHBOARD_SUPPRESSED,
  [DASHBOARD_SCREENS.RECEIVED_EMAIL]: APP_PATHS.DASHBOARD_RECEIVED_EMAIL,
  [DASHBOARD_SCREENS.AUDIENCE]: APP_PATHS.DASHBOARD_AUDIENCE,
  [DASHBOARD_SCREENS.TEMPLATE]: APP_PATHS.DASHBOARD_TEMPLATE,
  [DASHBOARD_SCREENS.BROADCAST]: APP_PATHS.DASHBOARD_BROADCAST,
  [DASHBOARD_SCREENS.LOG]: APP_PATHS.DASHBOARD_LOG,
}

export const dashboardPath = (screen: DashboardScreen, id: string = ''): string =>
  fillPath(DASHBOARD_SCREEN_PATHS[screen], { id })

export const DASHBOARD_SETTINGS_TAB_IDS: DashboardSettingsTabs = {
  USAGE: 'usage',
  BILLING: 'billing',
  TEAM: 'team',
  SECURITY: 'security',
  INTEGRATIONS: 'integrations',
  UNSUBSCRIBE_PAGE: 'unsubscribe-page',
  IMPORT: 'import',
  DOCUMENTS: 'documents',
  GENERAL: 'general',
  SERVER: 'server',
}

export const DASHBOARD_SETTINGS_TAB_PARAM: string = 'tab'

export const DASHBOARD_SETTINGS_VIEW_IDS: DashboardSettingsViews = {
  CONNECTIONS: 'connections',
  DEVELOPERS: 'developers',
  LIMITS: 'limits',
  MAIL: 'mail',
  MEMBERS: 'members',
  PAYMENTS: 'payments',
  PLAN: 'plan',
  ROLES: 'roles',
  SENDING: 'sending',
  SIGN_UPS: 'sign-ups',
}

export const DASHBOARD_SETTINGS_VIEW_PARAM: string = 'view'

export const dashboardSettingsPath = (
  tab: DashboardSettingsTab,
  view?: DashboardSettingsView,
): string => {
  const page = `${dashboardPath(DASHBOARD_SCREENS.SETTINGS)}?${DASHBOARD_SETTINGS_TAB_PARAM}=${tab}`
  return view ? `${page}&${DASHBOARD_SETTINGS_VIEW_PARAM}=${view}` : page
}

export const DASHBOARD_NAV = (): ShellNavGroupData[] => [
  {
    id: 'messaging',
    label: m['dashboard.main.nav.messaging.label'](),
    items: [
      {
        id: DASHBOARD_SCREENS.EMAILS,
        label: m['dashboard.main.nav.messaging.items.emails.label'](),
        icon: EnvelopeSimple,
        href: dashboardPath(DASHBOARD_SCREENS.EMAILS),
      },
      {
        id: DASHBOARD_SCREENS.INBOXES,
        label: m['dashboard.main.nav.messaging.items.inboxes.label'](),
        icon: Tray,
        href: dashboardPath(DASHBOARD_SCREENS.INBOXES),
      },
      {
        id: DASHBOARD_SCREENS.BROADCASTS,
        label: m['dashboard.main.nav.messaging.items.broadcasts.label'](),
        icon: Megaphone,
        href: dashboardPath(DASHBOARD_SCREENS.BROADCASTS),
      },
      {
        id: DASHBOARD_SCREENS.AUDIENCES,
        label: m['dashboard.main.nav.messaging.items.audiences.label'](),
        icon: UsersThree,
        href: dashboardPath(DASHBOARD_SCREENS.AUDIENCES),
      },
      {
        id: DASHBOARD_SCREENS.TEMPLATES,
        label: m['dashboard.main.nav.messaging.items.templates.label'](),
        icon: Layout,
        href: dashboardPath(DASHBOARD_SCREENS.TEMPLATES),
      },
      {
        id: DASHBOARD_SCREENS.AUTOMATIONS,
        label: m['dashboard.main.nav.messaging.items.automations.label'](),
        icon: TreeStructure,
        href: dashboardPath(DASHBOARD_SCREENS.AUTOMATIONS),
      },
      {
        id: DASHBOARD_SCREENS.METRICS,
        label: m['dashboard.main.nav.messaging.items.metrics.label'](),
        icon: ChartLine,
        href: dashboardPath(DASHBOARD_SCREENS.METRICS),
      },
    ],
  },
  {
    id: 'developers',
    label: m['dashboard.main.nav.developers.label'](),
    items: [
      {
        id: DASHBOARD_SCREENS.DOMAINS,
        label: m['dashboard.main.nav.developers.items.domains.label'](),
        icon: Globe,
        href: dashboardPath(DASHBOARD_SCREENS.DOMAINS),
      },
      {
        id: DASHBOARD_SCREENS.API_KEYS,
        label: m['dashboard.main.nav.developers.items.apiKeys.label'](),
        icon: Key,
        href: dashboardPath(DASHBOARD_SCREENS.API_KEYS),
      },
      {
        id: DASHBOARD_SCREENS.WEBHOOKS,
        label: m['dashboard.main.nav.developers.items.webhooks.label'](),
        icon: WebhooksLogo,
        href: dashboardPath(DASHBOARD_SCREENS.WEBHOOKS),
      },
      {
        id: DASHBOARD_SCREENS.LOGS,
        label: m['dashboard.main.nav.developers.items.logs.label'](),
        icon: ListMagnifyingGlass,
        href: dashboardPath(DASHBOARD_SCREENS.LOGS),
      },
    ],
  },
]

export const DASHBOARD_COMMANDS = (): CommandMenuSection[] => DASHBOARD_NAV().map(
  (group) => ({
    key: group.id,
    heading: group.label,
    items: group.items.map((item) => ({
      id: item.id,
      label: item.label,
      icon: item.icon,
      href: item.href,
    })),
  }),
)

export const DASHBOARD_WORKSPACES = (): ShellWorkspace[] => [
  {
    id: 'acme-mail',
    name: m['dashboard.main.workspaces.acmeMail.name'](),
    caption: m['dashboard.main.workspaces.acmeMail.caption'](),
  },
  {
    id: 'side-project',
    name: m['dashboard.main.workspaces.sideProject.name'](),
    caption: m['dashboard.main.workspaces.sideProject.caption'](),
  },
  {
    id: 'staging',
    name: m['dashboard.main.workspaces.staging.name'](),
    caption: m['dashboard.main.workspaces.staging.caption'](),
  },
]

export const DASHBOARD_WORKSPACE_ID: string = 'acme-mail'

export const DASHBOARD_USER = (): ShellUser => ({
  id: 'ada',
  name: m['dashboard.main.user.name'](),
  email: m['dashboard.main.user.email'](),
})

export const DASHBOARD_WORKSPACE_ACTIONS = (): ShellMenuAction[] => [
  { id: 'create', label: m['dashboard.main.workspaceActions.create.label'](), icon: Plus },
]

export const DASHBOARD_SIGN_OUT_ACTION: string = 'sign-out'

export const DASHBOARD_BRAND_HOME = (): string => m['dashboard.main.brandHome']()

export const DASHBOARD_BRAND_SITE = (): string => m['dashboard.main.brandSite']()

export const DASHBOARD_STATUS_ACTION: string = 'status'

export const DASHBOARD_PANELS: DashboardPanels = {
  ASK: 'ask',
  DOCS: 'docs',
}

export const DASHBOARD_USER_ACTIONS = (): ShellMenuAction[] => [
  {
    id: DASHBOARD_SCREENS.PROFILE,
    label: m['dashboard.main.userActions.profile.label'](),
    icon: UserCircle,
    href: APP_PATHS.DASHBOARD_PROFILE,
  },
  {
    id: 'docs',
    label: m['dashboard.main.userActions.docs.label'](),
    icon: BookOpenText,
    href: `${SITE_SURFACE_ORIGIN}${APP_PATHS.DOCS}`,
    external: true,
  },
  {
    id: DASHBOARD_STATUS_ACTION,
    label: m['dashboard.main.userActions.statusAction.label'](),
    icon: Pulse,
    href: STATUS_PAGE_HREF,
    external: true,
  },
  {
    id: DASHBOARD_SIGN_OUT_ACTION,
    label: m['dashboard.main.userActions.signOutAction.label'](),
    icon: SignOut,
    destructive: true,
  },
]

export const DASHBOARD_USAGE_USED: number = 28400

export const DASHBOARD_USAGE_LIMIT: number = 30000

export const DASHBOARD_STATUSES = (): DesignSystemOption[] => [
  { value: 'all', label: m['dashboard.main.statuses.all.label'](), description: '' },
  { value: 'delivered', label: m['dashboard.main.statuses.delivered.label'](), description: '' },
  { value: 'opened', label: m['dashboard.main.statuses.opened.label'](), description: '' },
  { value: 'bounced', label: m['dashboard.main.statuses.bounced.label'](), description: '' },
  { value: 'queued', label: m['dashboard.main.statuses.queued.label'](), description: '' },
]

export const DASHBOARD_DEFAULT_STATUS: string = 'all'

export const DASHBOARD_EMAIL_PROPERTIES = (): PropertyListItem[] => [
  {
    id: 'from',
    label: m['dashboard.main.emailProperties.from.label'](),
    value: m['dashboard.main.emailProperties.from.value'](),
  },
  {
    id: 'to',
    label: m['dashboard.main.emailProperties.to.label'](),
    value: m['dashboard.main.emailProperties.to.value'](),
  },
  {
    id: 'subject',
    label: m['dashboard.main.emailProperties.subject.label'](),
    value: m['dashboard.main.emailProperties.subject.value'](),
  },
  {
    id: 'id',
    label: m['dashboard.main.emailProperties.id.label'](),
    value: 'em_02c41d09b7e4',
    copy: 'em_02c41d09b7e4',
    field: true,
  },
  {
    id: 'sent',
    label: m['dashboard.main.emailProperties.sent.label'](),
    value: '25 Nov 2026, 14:02',
  },
  {
    id: 'domain',
    label: m['dashboard.main.emailProperties.domain.label'](),
    value: 'mail.example.com',
  },
]

export const DASHBOARD_EMAIL_HTML: string = `<!doctype html>
<html>
  <body style="margin:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#1c2024">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px">
            <tr>
              <td style="padding:32px 32px 8px">
                <div style="width:36px;height:36px;border-radius:9px;background:#0a0a0b"></div>
                <h1 style="margin:24px 0 0;font-size:20px;line-height:28px">Confirm your new address</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 32px 0;font-size:14px;line-height:24px;color:#52525b">
                <p style="margin:0 0 12px">Hi Grace,</p>
                <p style="margin:0 0 20px">You asked to use grace@example.com for your account. Confirm it with the button below. The link works for 24 hours.</p>
                <a href="https://example.com/confirm/8f2c41d0" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#0a0a0b;color:#ffffff;font-weight:600;text-decoration:none">Confirm address</a>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 32px;font-size:12px;line-height:20px;color:#a1a1aa">
                If this was not you, ignore this message and nothing changes.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

export const DASHBOARD_DOMAINS = (): DashboardDomainItem[] => [
  { id: 'dom_01', name: 'mail.example.com', status: 'success', statusLabel: m['dashboard.main.domains.dom01.statusLabel'](), region: m['dashboard.main.domains.dom01.region'](), created: '12 Nov 2026' },
  { id: 'dom_02', name: 'news.example.com', status: 'warning', statusLabel: m['dashboard.main.domains.dom02.statusLabel'](), region: m['dashboard.main.domains.dom02.region'](), created: '20 Nov 2026' },
  { id: 'dom_03', name: 'example.org', status: 'danger', statusLabel: m['dashboard.main.domains.dom03.statusLabel'](), region: m['dashboard.main.domains.dom03.region'](), created: '2 Oct 2026' },
]

export const DASHBOARD_DOMAIN_COLUMNS = (): DataColumn<DashboardDomainItem>[] => [
  {
    id: 'name',
    header: m['dashboard.main.domainColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'status',
    header: m['dashboard.main.domainColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.status}>{row.statusLabel}</Badge>,
  },
  {
    id: 'region',
    header: m['dashboard.main.domainColumns.region.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.region,
  },
  {
    id: 'created',
    header: m['dashboard.main.domainColumns.created.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.created,
    cell: (row) => row.created,
  },
]

export const DASHBOARD_RECORDS = (): DashboardRecord[] => [
  { id: 'mx', type: 'MX', host: 'send', value: 'feedback.mail.example.net', priority: '10', ttl: m['dashboard.main.records.mx.ttl'](), status: 'success', statusLabel: m['dashboard.main.records.mx.statusLabel']() },
  { id: 'spf', type: 'TXT', host: 'send', value: 'v=spf1 include:mail.example.net ~all', priority: '', ttl: m['dashboard.main.records.spf.ttl'](), status: 'success', statusLabel: m['dashboard.main.records.spf.statusLabel']() },
  { id: 'dkim', type: 'TXT', host: 'key1._domainkey', value: 'p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8f2c41d09b7e45a1', priority: '', ttl: m['dashboard.main.records.dkim.ttl'](), status: 'success', statusLabel: m['dashboard.main.records.dkim.statusLabel']() },
  { id: 'dmarc', type: 'TXT', host: '_dmarc', value: 'v=DMARC1; p=none;', priority: '', ttl: m['dashboard.main.records.dmarc.ttl'](), status: 'warning', statusLabel: m['dashboard.main.records.dmarc.statusLabel']() },
]

export const DASHBOARD_EMAIL_KINDS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_SCREENS.EMAILS,
    label: m['dashboard.main.emailKinds.emails.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SCREENS.RECEIVED,
    label: m['dashboard.main.emailKinds.received.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SCREENS.SUPPRESSED,
    label: m['dashboard.main.emailKinds.suppressed.label'](),
    description: '',
  },
]

export const DASHBOARD_EMAIL_KIND_LABEL = (): string => m['dashboard.main.emailKindLabel']()

export const DASHBOARD_AUTOMATIONS_TAB_ITEMS = (): PageTabItem<DashboardScreen>[] => [
  {
    value: DASHBOARD_SCREENS.AUTOMATIONS,
    label: m['dashboard.main.automationsTabItems.automations.label'](),
    href: APP_PATHS.DASHBOARD_AUTOMATIONS,
    icon: TreeStructure,
  },
  {
    value: DASHBOARD_SCREENS.EVENTS,
    label: m['dashboard.main.automationsTabItems.events.label'](),
    href: APP_PATHS.DASHBOARD_EVENTS,
    icon: Lightning,
  },
]

export const DASHBOARD_RECEIVED_COLUMNS = (): DataColumn<DashboardReceivedRow>[] => [
  {
    id: 'from',
    header: m['dashboard.main.receivedColumns.from.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-full max-w-0 @md:w-[36%]',
    cell: (row) => <DashboardSender person={row.from} />,
  },
  {
    id: 'to',
    header: m['dashboard.main.receivedColumns.to.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.to,
  },
  {
    id: 'subject',
    header: m['dashboard.main.receivedColumns.subject.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.subject,
    cell: (row) => row.subject,
  },
  {
    id: 'received',
    header: m['dashboard.main.receivedColumns.received.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.received,
  },
]

export const dashboardRecordFacts = (record: DashboardRecord): PropertyListItem[] => [
  {
    id: 'host',
    label: m['dashboard.main.recordColumns.host.header'](),
    value: record.host,
    copy: record.host,
    mono: true,
  },
  {
    id: 'value',
    label: m['dashboard.main.recordColumns.value.header'](),
    value: record.value,
    copy: record.value,
    mono: true,
  },
  ...(record.priority
    ? [
        {
          id: 'priority',
          label: m['dashboard.main.recordColumns.priority.header'](),
          value: record.priority,
        },
      ]
    : []),
  ...(record.ttl
    ? [{ id: 'ttl', label: m['dashboard.main.recordColumns.ttl.header'](), value: record.ttl }]
    : []),
]

export const DASHBOARD_RECORD_COLUMNS = (): DataColumn<DashboardRecord>[] => [
  { id: 'type', header: m['dashboard.main.recordColumns.type.header'](), kind: DATA_CELL_KINDS.PRIMARY, width: 'w-[72px] @max-md:w-[72px] @max-md:min-w-0 @max-md:max-w-none', cell: (row) => row.type },
  { id: 'host', header: m['dashboard.main.recordColumns.host.header'](), kind: DATA_CELL_KINDS.MONO, cell: (row) => row.host },
  {
    id: 'value',
    header: m['dashboard.main.recordColumns.value.header'](),
    kind: DATA_CELL_KINDS.MONO,
    width: 'w-[38%]',
    cell: (row) => <DashboardRecordValue value={row.value} />,
  },
  {
    id: 'priority',
    header: m['dashboard.main.recordColumns.priority.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    width: 'w-[80px]',
    cell: (row) => row.priority,
  },
  {
    id: 'ttl',
    header: m['dashboard.main.recordColumns.ttl.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    width: 'w-[80px]',
    cell: (row) => row.ttl,
  },
  {
    id: 'status',
    header: m['dashboard.main.recordColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.status}>{row.statusLabel}</Badge>,
  },
]

export const DASHBOARD_DOMAIN_EVENTS = (): TimelineItem[] => [
  { id: 'added', title: m['dashboard.main.domainEvents.added.title'](), time: '12 Nov, 09:14', tone: TIMELINE_TONES.NEUTRAL },
  { id: 'spf', title: m['dashboard.main.domainEvents.spf.title'](), time: '12 Nov, 09:21', tone: TIMELINE_TONES.SUCCESS },
  { id: 'dkim', title: m['dashboard.main.domainEvents.dkim.title'](), time: '12 Nov, 09:26', tone: TIMELINE_TONES.SUCCESS },
  { id: 'dmarc', title: m['dashboard.main.domainEvents.dmarc.title'](), time: '25 Nov, 14:00', tone: TIMELINE_TONES.WARNING, description: m['dashboard.main.domainEvents.dmarc.description']() },
]

export const DASHBOARD_KEY_COLUMNS = (): DataColumn<DashboardKey>[] => [
  {
    id: 'name',
    header: m['dashboard.main.keyColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'token',
    header: m['dashboard.main.keyColumns.token.header'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.token,
    cell: (row) => row.token,
  },
  {
    id: 'permission',
    header: m['dashboard.main.keyColumns.permission.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.permission,
    cell: (row) => <Badge variant="neutral">{row.permission}</Badge>,
  },
  {
    id: 'domain',
    header: m['dashboard.main.keyColumns.domain.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.domain,
  },
  {
    id: 'lastUsed',
    header: m['dashboard.main.keyColumns.lastUsed.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.lastUsed,
  },
  {
    id: 'created',
    header: m['dashboard.main.keyColumns.created.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.created,
    cell: (row) => row.created,
  },
]

export const DASHBOARD_TEST_MODE_LABEL = (): string => m['dashboard.main.testModeLabel']()

export const DASHBOARD_TEST_EMAIL_LABEL = (): string => m['dashboard.main.testEmailLabel']()

export const DASHBOARD_TEST_EMAIL_DETAIL = (): PropertyListItem => ({
  id: 'mode',
  label: m['dashboard.main.testEmailDetail.label'](),
  value: m['dashboard.main.testEmailDetail.value'](),
})

export const DASHBOARD_PERMISSIONS = (): DesignSystemOption[] => [
  { value: 'full', label: m['dashboard.main.permissions.full.label'](), description: m['dashboard.main.permissions.full.description']() },
  { value: 'sending', label: m['dashboard.main.permissions.sending.label'](), description: m['dashboard.main.permissions.sending.description']() },
  {
    value: DASHBOARD_MODES.TEST,
    label: DASHBOARD_TEST_MODE_LABEL(),
    description: m['dashboard.main.permissions.test.description'](),
  },
]

export const DASHBOARD_EMAIL_MODES = (): DesignSystemOption[] => [
  { value: 'all', label: m['dashboard.main.emailModes.all.label'](), description: '' },
  {
    value: DASHBOARD_MODES.LIVE,
    label: m['dashboard.main.emailModes.live.label'](),
    description: '',
  },
  {
    value: DASHBOARD_MODES.TEST,
    label: m['dashboard.main.emailModes.test.label'](),
    description: '',
  },
]

export const DASHBOARD_DEFAULT_PERMISSION: string = 'sending'

export const DASHBOARD_ALL_DOMAINS = (): string => m['dashboard.main.allDomains']()

export const DASHBOARD_ALL_DOMAINS_VALUE: string = 'all'

export const DASHBOARD_NEW_KEY: string = 'key_live_3d91f0a7c25e4b68a1f2'

export const DASHBOARD_OK_STATUS_MAX: number = 299

export const DASHBOARD_CLIENT_ERROR_MAX: number = 499

export const dashboardLogBadge = (status: number): DashboardStatusLook['badge'] => {
  if (status <= DASHBOARD_OK_STATUS_MAX) return 'success'
  return status <= DASHBOARD_CLIENT_ERROR_MAX ? 'warning' : 'danger'
}

export const DASHBOARD_LOG_COLUMNS = (): DataColumn<DashboardLog>[] => [
  {
    id: 'endpoint',
    header: m['dashboard.main.logColumns.endpoint.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-[36%]',
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2 font-mono text-xs font-normal">
        <MethodTag method={row.method} size="bar" />
        <span className="min-w-0 truncate">/{row.path}</span>
        {row.tool ? (
          <span className="text-muted-foreground min-w-0 truncate">{row.tool}</span>
        ) : null}
        {row.test ? <Badge variant="neutral">{DASHBOARD_TEST_EMAIL_LABEL()}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'status',
    header: m['dashboard.main.logColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={dashboardLogBadge(row.status)}>{row.status}</Badge>
    ),
  },
  {
    id: 'reason',
    header: m['dashboard.main.logColumns.reason.header'](),
    hideBelow: DATA_HIDE_BELOWS.LG,
    stacked: (row) => row.reason,
    cell: (row) =>
      row.reason ? <span className="font-mono text-xs">{row.reason}</span> : null,
  },
  {
    id: 'duration',
    header: m['dashboard.main.logColumns.duration.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.duration,
  },
  { id: 'time', header: m['dashboard.main.logColumns.time.header'](), kind: DATA_CELL_KINDS.DATE, hideBelow: DATA_HIDE_BELOWS.MD, stacked: (row) => row.time, cell: (row) => row.time },
]

export const DESIGN_SYSTEM_STUDIO_PARAM: string = 'studio'

export const DESIGN_SYSTEM_STUDIO_QUERY: string = '?studio=1'

export const DESIGN_SYSTEM_STUDIO_NAME = (): string => m['dashboard.main.designSystemStudioName']()

export const DESIGN_SYSTEM_SHELL_DEMO_NAV = (): ShellNavGroupData[] => DASHBOARD_NAV().map(
  (group) => ({
    id: group.id,
    label: group.label,
    items: group.items.map((item) => ({
      id: item.id,
      label: item.label,
      icon: item.icon,
      count: item.count,
      badge: item.badge,
    })),
  }),
)

export const DESIGN_SYSTEM_SHELL_DEMO_CRUMBS = (): BreadcrumbItem[] => [
  {
    id: 'workspace',
    label: m['dashboard.main.designSystemShellDemoCrumbs.workspace.label'](),
    href: APP_PATHS.DASHBOARD,
  },
  {
    id: 'domains',
    label: m['dashboard.main.designSystemShellDemoCrumbs.domains.label'](),
    href: APP_PATHS.DASHBOARD,
  },
  { id: 'domain', label: 'mail.example.com' },
]

export const DESIGN_SYSTEM_SHELL_DEMO_TAG_CRUMBS = (): BreadcrumbItem[] => [
  {
    id: 'workspace',
    label: m['dashboard.main.designSystemShellDemoCrumbs.workspace.label'](),
    href: APP_PATHS.DASHBOARD,
  },
  {
    id: 'domains',
    label: m['dashboard.main.designSystemShellDemoCrumbs.domains.label'](),
    href: APP_PATHS.DASHBOARD,
    icon: Globe,
  },
]

export const DESIGN_SYSTEM_SHELL_DEMO_TONES: TimelineTone[] = [
  TIMELINE_TONES.NEUTRAL,
  TIMELINE_TONES.SUCCESS,
  TIMELINE_TONES.WARNING,
  TIMELINE_TONES.DANGER,
  TIMELINE_TONES.INFO,
]

export const DESIGN_SYSTEM_SHELL_DEMO_SIZES: IconTileSize[] = [
  ICON_TILE_SIZES.SM,
  ICON_TILE_SIZES.MD,
  ICON_TILE_SIZES.LG,
]

export const DESIGN_SYSTEM_DASHBOARD_SCREENS: DesignSystemDashboardScreen[] = [
  {
    id: DASHBOARD_SCREENS.EMAILS,
    title: () => m['dashboard.main.designSystemDashboardScreens.emails.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.emails.description'](),
    built: 'ShellPage, ActionButton, SearchField, Select, TimeRangeFilter, DataTable, Pagination',
  },
  {
    id: DASHBOARD_SCREENS.EMAIL,
    title: () => m['dashboard.main.designSystemDashboardScreens.email.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.email.description'](),
    built: 'ShellPage, IconTile, PropertyList, PageTabs, CodeFigure, Timeline',
  },
  {
    id: DASHBOARD_SCREENS.TEMPLATES,
    title: () => m['dashboard.main.designSystemDashboardScreens.templates.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.templates.description'](),
    built: 'ShellPage, ActionButton, SearchField, Select, DataTable',
  },
  {
    id: DASHBOARD_SCREENS.BROADCASTS,
    title: () => m['dashboard.main.designSystemDashboardScreens.broadcasts.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.broadcasts.description'](),
    built: 'ShellPage, ActionButton, SearchField, Select, DataTable, Dialog',
  },
  {
    id: DASHBOARD_SCREENS.WEBHOOKS,
    title: () => m['dashboard.main.designSystemDashboardScreens.webhooks.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.webhooks.description'](),
    built: 'ShellPage, ActionButton, SearchField, Select, EmptySlot',
  },
  {
    id: DASHBOARD_SCREENS.DOMAIN,
    title: () => m['dashboard.main.designSystemDashboardScreens.domain.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.domain.description'](),
    built: 'ShellPage, Notice, DataTable, CopyButton, SettingsSection, Switch, Timeline',
  },
  {
    id: DASHBOARD_SCREENS.API_KEYS,
    title: () => m['dashboard.main.designSystemDashboardScreens.apiKeys.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.apiKeys.description'](),
    built: 'ShellPage, ActionButton, DataTable, Dialog, Input, Select, CopyField, Notice',
  },
  {
    id: DASHBOARD_SCREENS.AUTOMATION,
    title: () => m['dashboard.main.designSystemDashboardScreens.automation.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.automation.description'](),
    built: 'ShellPage, StatTile, FlowCanvas, DataTable, Timeline',
  },
  {
    id: DASHBOARD_SCREENS.METRICS,
    title: () => m['dashboard.main.designSystemDashboardScreens.metrics.title'](),
    description:
      () => m['dashboard.main.designSystemDashboardScreens.metrics.description'](),
    built:
      'ShellPage, PageTabs, Select, TimeRangeFilter, StatTile, Panel, EntityStack, DataTable, RankedBars, Notice, EmptySlot',
  },
  {
    id: DASHBOARD_SCREENS.LOGS,
    title: () => m['dashboard.main.designSystemDashboardScreens.logs.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.logs.description'](),
    built: 'ShellPage, SearchField, Select, DataTable, MethodTag, Badge',
  },
  {
    id: DASHBOARD_SCREENS.SETTINGS,
    title: () => m['dashboard.main.designSystemDashboardScreens.settings.title'](),
    description:
      () => m['dashboard.main.designSystemDashboardScreens.settings.description'](),
    built: 'ShellPage, PageTabs, SettingsSection, SettingsRow, UsageMeter, DataTable, Dialog',
  },
  {
    id: DASHBOARD_SCREENS.PROFILE,
    title: () => m['dashboard.main.designSystemDashboardScreens.profile.title'](),
    description: () => m['dashboard.main.designSystemDashboardScreens.profile.description'](),
    built: 'ShellPage, SettingsSection, SettingsRow, SegmentedToggle, Switch',
  },
]

export const DASHBOARD_ASK_EMAIL_ID: string = 'em_04'

export const DASHBOARD_ASK_DOMAIN_ID: string = 'dom_02'
