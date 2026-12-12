import { DashboardRecordValue } from '@/components/dashboard/dashboard-record-value'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { DesignSystemDashboardScreen, DashboardDomainItem, DashboardKey, DashboardLog, DashboardPanels, DashboardReceivedRow, DashboardRecord, DashboardScreens, DashboardSettingsTabs } from '@/types/interfaces/dashboard'
import type { DashboardAppPath, DashboardScreen, DashboardSettingsTab } from '@/types/types/dashboard'
import { BookOpenText, ChartLine, EnvelopeSimple, Globe, Key, Layout, Lightning, ListMagnifyingGlass, Megaphone, Plus, Pulse, SignOut, Swatches, TreeStructure, UserCircle, UsersThree, WebhooksLogo } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { STATUS_PAGE_URL } from '@repo/ui/constants/urls'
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

export const dashboardSettingsPath = (tab: DashboardSettingsTab): string =>
  `${dashboardPath(DASHBOARD_SCREENS.SETTINGS)}?${DASHBOARD_SETTINGS_TAB_PARAM}=${tab}`

export const DASHBOARD_NAV: ShellNavGroupData[] = [
  {
    id: 'messaging',
    label: 'Messaging',
    items: [
      {
        id: DASHBOARD_SCREENS.EMAILS,
        label: 'Emails',
        icon: EnvelopeSimple,
        href: dashboardPath(DASHBOARD_SCREENS.EMAILS),
      },
      {
        id: DASHBOARD_SCREENS.BROADCASTS,
        label: 'Broadcasts',
        icon: Megaphone,
        href: dashboardPath(DASHBOARD_SCREENS.BROADCASTS),
      },
      {
        id: DASHBOARD_SCREENS.AUDIENCES,
        label: 'Audiences',
        icon: UsersThree,
        href: dashboardPath(DASHBOARD_SCREENS.AUDIENCES),
      },
      {
        id: DASHBOARD_SCREENS.TEMPLATES,
        label: 'Templates',
        icon: Layout,
        href: dashboardPath(DASHBOARD_SCREENS.TEMPLATES),
      },
      {
        id: DASHBOARD_SCREENS.AUTOMATIONS,
        label: 'Automations',
        icon: TreeStructure,
        href: dashboardPath(DASHBOARD_SCREENS.AUTOMATIONS),
      },
      {
        id: DASHBOARD_SCREENS.METRICS,
        label: 'Metrics',
        icon: ChartLine,
        href: dashboardPath(DASHBOARD_SCREENS.METRICS),
      },
    ],
  },
  {
    id: 'developers',
    label: 'Developers',
    items: [
      {
        id: DASHBOARD_SCREENS.DOMAINS,
        label: 'Domains',
        icon: Globe,
        href: dashboardPath(DASHBOARD_SCREENS.DOMAINS),
      },
      {
        id: DASHBOARD_SCREENS.API_KEYS,
        label: 'API keys',
        icon: Key,
        href: dashboardPath(DASHBOARD_SCREENS.API_KEYS),
      },
      {
        id: DASHBOARD_SCREENS.WEBHOOKS,
        label: 'Webhooks',
        icon: WebhooksLogo,
        href: dashboardPath(DASHBOARD_SCREENS.WEBHOOKS),
      },
      {
        id: DASHBOARD_SCREENS.LOGS,
        label: 'Logs',
        icon: ListMagnifyingGlass,
        href: dashboardPath(DASHBOARD_SCREENS.LOGS),
      },
    ],
  },
]

export const DASHBOARD_COMMANDS: CommandMenuSection[] = DASHBOARD_NAV.map(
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

export const DASHBOARD_WORKSPACES: ShellWorkspace[] = [
  { id: 'acme-mail', name: 'Acme Mail', caption: 'Team workspace' },
  { id: 'side-project', name: 'Side project', caption: 'Personal' },
  { id: 'staging', name: 'Staging', caption: 'Team workspace' },
]

export const DASHBOARD_WORKSPACE_ID: string = 'acme-mail'

export const DASHBOARD_USER: ShellUser = {
  id: 'ada',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
}

export const DASHBOARD_WORKSPACE_ACTIONS: ShellMenuAction[] = [
  { id: 'create', label: 'Create a workspace', icon: Plus },
]

export const DASHBOARD_SIGN_OUT_ACTION: string = 'sign-out'

export const DASHBOARD_BRAND_HOME: string = 'Dashboard home'

export const DASHBOARD_BRAND_SITE: string = 'Go to the site'

export const DASHBOARD_STATUS_ACTION: string = 'status'

export const DASHBOARD_PANELS: DashboardPanels = {
  ASK: 'ask',
  DOCS: 'docs',
}

export const DASHBOARD_USER_ACTIONS: ShellMenuAction[] = [
  {
    id: DASHBOARD_SCREENS.PROFILE,
    label: 'Profile',
    icon: UserCircle,
    href: APP_PATHS.DASHBOARD_PROFILE,
  },
  { id: 'docs', label: 'Docs', icon: BookOpenText, href: APP_PATHS.DOCS, external: true },
  {
    id: DASHBOARD_STATUS_ACTION,
    label: 'Status',
    icon: Pulse,
    href: STATUS_PAGE_URL || APP_PATHS.STATUS,
    external: true,
  },
  {
    id: 'design-system',
    label: 'Design system',
    icon: Swatches,
    href: APP_PATHS.DESIGN_SYSTEM,
  },
  { id: DASHBOARD_SIGN_OUT_ACTION, label: 'Sign out', icon: SignOut, destructive: true },
]

export const DASHBOARD_USAGE_USED: number = 28400

export const DASHBOARD_USAGE_LIMIT: number = 30000

export const DASHBOARD_STATUSES: DesignSystemOption[] = [
  { value: 'all', label: 'All statuses', description: '' },
  { value: 'delivered', label: 'Delivered', description: '' },
  { value: 'opened', label: 'Opened', description: '' },
  { value: 'bounced', label: 'Bounced', description: '' },
  { value: 'queued', label: 'Queued', description: '' },
]

export const DASHBOARD_DEFAULT_STATUS: string = 'all'

export const DASHBOARD_EMAIL_PROPERTIES: PropertyListItem[] = [
  { id: 'from', label: 'From', value: 'Acme <hello@mail.example.com>' },
  { id: 'to', label: 'To', value: 'grace@example.com' },
  { id: 'subject', label: 'Subject', value: 'Confirm your new address' },
  { id: 'id', label: 'Email ID', value: 'em_02c41d09b7e4', copy: 'em_02c41d09b7e4', field: true },
  { id: 'sent', label: 'Sent', value: '25 Nov 2026, 14:02' },
  { id: 'domain', label: 'Domain', value: 'mail.example.com' },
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

export const DASHBOARD_DOMAINS: DashboardDomainItem[] = [
  { id: 'dom_01', name: 'mail.example.com', status: 'success', statusLabel: 'Verified', region: 'North Virginia', created: '12 Nov 2026' },
  { id: 'dom_02', name: 'news.example.com', status: 'warning', statusLabel: 'Pending', region: 'Ireland', created: '20 Nov 2026' },
  { id: 'dom_03', name: 'example.org', status: 'danger', statusLabel: 'Failed', region: 'Tokyo', created: '2 Oct 2026' },
]

export const DASHBOARD_DOMAIN_COLUMNS: DataColumn<DashboardDomainItem>[] = [
  { id: 'name', header: 'Domain', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.status}>{row.statusLabel}</Badge>,
  },
  {
    id: 'region',
    header: 'Region',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.region,
  },
  { id: 'created', header: 'Created', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.created },
]

export const DASHBOARD_RECORDS: DashboardRecord[] = [
  { id: 'mx', type: 'MX', host: 'send', value: 'feedback.mail.example.net', priority: '10', ttl: 'Auto', status: 'success', statusLabel: 'Verified' },
  { id: 'spf', type: 'TXT', host: 'send', value: 'v=spf1 include:mail.example.net ~all', priority: '', ttl: 'Auto', status: 'success', statusLabel: 'Verified' },
  { id: 'dkim', type: 'TXT', host: 'key1._domainkey', value: 'p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8f2c41d09b7e45a1', priority: '', ttl: 'Auto', status: 'success', statusLabel: 'Verified' },
  { id: 'dmarc', type: 'TXT', host: '_dmarc', value: 'v=DMARC1; p=none;', priority: '', ttl: 'Auto', status: 'warning', statusLabel: 'Pending' },
]

export const DASHBOARD_EMAIL_KINDS: DesignSystemOption[] = [
  { value: DASHBOARD_SCREENS.EMAILS, label: 'Sent', description: '' },
  { value: DASHBOARD_SCREENS.RECEIVED, label: 'Received', description: '' },
  { value: DASHBOARD_SCREENS.SUPPRESSED, label: 'Suppressed', description: '' },
]

export const DASHBOARD_EMAIL_KIND_LABEL: string = 'Sent, received or suppressed'

export const DASHBOARD_AUTOMATIONS_TAB_ITEMS: PageTabItem<DashboardScreen>[] = [
  {
    value: DASHBOARD_SCREENS.AUTOMATIONS,
    label: 'Automations',
    href: APP_PATHS.DASHBOARD_AUTOMATIONS,
    icon: TreeStructure,
  },
  {
    value: DASHBOARD_SCREENS.EVENTS,
    label: 'Events',
    href: APP_PATHS.DASHBOARD_EVENTS,
    icon: Lightning,
  },
]

export const DASHBOARD_RECEIVED_COLUMNS: DataColumn<DashboardReceivedRow>[] = [
  { id: 'from', header: 'From', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.from },
  {
    id: 'to',
    header: 'To',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.to,
  },
  {
    id: 'subject',
    header: 'Subject',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.subject,
  },
  { id: 'received', header: 'Received', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.received },
]

export const DASHBOARD_RECORD_COLUMNS: DataColumn<DashboardRecord>[] = [
  { id: 'type', header: 'Type', kind: DATA_CELL_KINDS.PRIMARY, width: 'w-[72px]', cell: (row) => row.type },
  { id: 'host', header: 'Host', kind: DATA_CELL_KINDS.MONO, cell: (row) => row.host },
  {
    id: 'value',
    header: 'Value',
    kind: DATA_CELL_KINDS.MONO,
    width: 'w-[38%]',
    cell: (row) => <DashboardRecordValue value={row.value} />,
  },
  {
    id: 'priority',
    header: 'Priority',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    width: 'w-[80px]',
    cell: (row) => row.priority,
  },
  {
    id: 'ttl',
    header: 'TTL',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    width: 'w-[80px]',
    cell: (row) => row.ttl,
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.status}>{row.statusLabel}</Badge>,
  },
]

export const DASHBOARD_DOMAIN_EVENTS: TimelineItem[] = [
  { id: 'added', title: 'Domain added', time: '12 Nov, 09:14', tone: TIMELINE_TONES.NEUTRAL },
  { id: 'spf', title: 'SPF and MX verified', time: '12 Nov, 09:21', tone: TIMELINE_TONES.SUCCESS },
  { id: 'dkim', title: 'DKIM verified', time: '12 Nov, 09:26', tone: TIMELINE_TONES.SUCCESS },
  { id: 'dmarc', title: 'DMARC is still propagating', time: '25 Nov, 14:00', tone: TIMELINE_TONES.WARNING, description: 'Checked again every ten minutes.' },
]

export const DASHBOARD_KEY_COLUMNS: DataColumn<DashboardKey>[] = [
  { id: 'name', header: 'Name', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  { id: 'token', header: 'Token', kind: DATA_CELL_KINDS.MONO, cell: (row) => row.token },
  {
    id: 'permission',
    header: 'Permission',
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => <Badge variant="neutral">{row.permission}</Badge>,
  },
  {
    id: 'domain',
    header: 'Domain',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.domain,
  },
  {
    id: 'lastUsed',
    header: 'Last used',
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.lastUsed,
  },
  { id: 'created', header: 'Created', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.created },
]

export const DASHBOARD_TEST_MODE_LABEL: string = 'Test mode'

export const DASHBOARD_TEST_EMAIL_LABEL: string = 'Test'

export const DASHBOARD_TEST_EMAIL_DETAIL: PropertyListItem = {
  id: 'mode',
  label: 'Mode',
  value: 'Test. Nothing left the service.',
}

export const DASHBOARD_PERMISSIONS: DesignSystemOption[] = [
  { value: 'full', label: 'Full access', description: 'Can create, read, change and delete anything.' },
  { value: 'sending', label: 'Sending access', description: 'Can send email and nothing else.' },
  {
    value: DASHBOARD_MODES.TEST,
    label: DASHBOARD_TEST_MODE_LABEL,
    description: 'Sends nothing. Every email is simulated and reaches nobody.',
  },
]

export const DASHBOARD_EMAIL_MODES: DesignSystemOption[] = [
  { value: 'all', label: 'Real and test', description: '' },
  { value: DASHBOARD_MODES.LIVE, label: 'Real emails', description: '' },
  { value: DASHBOARD_MODES.TEST, label: 'Test emails', description: '' },
]

export const DASHBOARD_DEFAULT_PERMISSION: string = 'sending'

export const DASHBOARD_ALL_DOMAINS: string = 'All domains'

export const DASHBOARD_ALL_DOMAINS_VALUE: string = 'all'

export const DASHBOARD_NEW_KEY: string = 'key_live_3d91f0a7c25e4b68a1f2'

export const DASHBOARD_OK_STATUS_MAX: number = 299

export const DASHBOARD_CLIENT_ERROR_MAX: number = 499

export const dashboardLogBadge = (status: number): DashboardStatusLook['badge'] => {
  if (status <= DASHBOARD_OK_STATUS_MAX) return 'success'
  return status <= DASHBOARD_CLIENT_ERROR_MAX ? 'warning' : 'danger'
}

export const DASHBOARD_LOG_COLUMNS: DataColumn<DashboardLog>[] = [
  {
    id: 'endpoint',
    header: 'Endpoint',
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-[36%]',
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2 font-mono text-xs font-normal">
        <MethodTag method={row.method} size="bar" />
        <span className="min-w-0 truncate">/{row.path}</span>
        {row.tool ? (
          <span className="text-muted-foreground min-w-0 truncate">{row.tool}</span>
        ) : null}
        {row.test ? <Badge variant="neutral">{DASHBOARD_TEST_EMAIL_LABEL}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={dashboardLogBadge(row.status)}>{row.status}</Badge>
    ),
  },
  {
    id: 'reason',
    header: 'Reason',
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) =>
      row.reason ? <span className="font-mono text-xs">{row.reason}</span> : null,
  },
  {
    id: 'duration',
    header: 'Duration',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.duration,
  },
  { id: 'time', header: 'Time', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.time },
]

export const DESIGN_SYSTEM_STUDIO_PARAM: string = 'studio'

export const DESIGN_SYSTEM_STUDIO_QUERY: string = '?studio=1'

export const DESIGN_SYSTEM_STUDIO_NAME: string = 'Welcome series'

export const DESIGN_SYSTEM_SHELL_DEMO_NAV: ShellNavGroupData[] = DASHBOARD_NAV.map(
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

export const DESIGN_SYSTEM_SHELL_DEMO_CRUMBS: BreadcrumbItem[] = [
  { id: 'workspace', label: 'Acme Mail', href: APP_PATHS.DESIGN_SYSTEM },
  { id: 'domains', label: 'Domains', href: APP_PATHS.DESIGN_SYSTEM },
  { id: 'domain', label: 'mail.example.com' },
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
    title: 'Emails',
    description: 'A list page: one action on N, a search and two filters, a table and paging.',
    built: 'ShellPage, ActionButton, SearchField, Select, TimeRangeFilter, DataTable, Pagination',
  },
  {
    id: DASHBOARD_SCREENS.EMAIL,
    title: 'One email',
    description: 'A detail page: facts about the message, its body in three forms and its events.',
    built: 'ShellPage, IconTile, PropertyList, PageTabs, CodeFigure, Timeline',
  },
  {
    id: DASHBOARD_SCREENS.TEMPLATES,
    title: 'Templates',
    description: 'A table with a search and a status filter.',
    built: 'ShellPage, ActionButton, SearchField, Select, DataTable',
  },
  {
    id: DASHBOARD_SCREENS.BROADCASTS,
    title: 'Broadcasts',
    description: 'A table with two filters and a create dialog built from a list of fields.',
    built: 'ShellPage, ActionButton, SearchField, Select, DataTable, Dialog',
  },
  {
    id: DASHBOARD_SCREENS.WEBHOOKS,
    title: 'An empty page',
    description: 'The toolbar stays, and the list is the illustrated empty state until one is added.',
    built: 'ShellPage, ActionButton, SearchField, Select, EmptySlot',
  },
  {
    id: DASHBOARD_SCREENS.DOMAIN,
    title: 'One domain',
    description: 'DNS records with a copy button on each value, tracking switches and a history.',
    built: 'ShellPage, Notice, DataTable, CopyButton, SettingsSection, Switch, Timeline',
  },
  {
    id: DASHBOARD_SCREENS.API_KEYS,
    title: 'API keys',
    description: 'A table and a form in a dialog. Enter creates the key, and the next dialog shows it once.',
    built: 'ShellPage, ActionButton, DataTable, Dialog, Input, Select, CopyField, Notice',
  },
  {
    id: DASHBOARD_SCREENS.AUTOMATION,
    title: 'One automation',
    description: 'A flow that can be edited, its figures, and what it did lately.',
    built: 'ShellPage, StatTile, FlowCanvas, DataTable, Timeline',
  },
  {
    id: DASHBOARD_SCREENS.METRICS,
    title: 'Metrics',
    description:
      'Four figures, then their history by event, by domain and as two rates, and a second view with what the sending platform measured.',
    built:
      'ShellPage, PageTabs, Select, TimeRangeFilter, StatTile, Panel, EntityStack, DataTable, RankedBars, Notice, EmptySlot',
  },
  {
    id: DASHBOARD_SCREENS.LOGS,
    title: 'Logs',
    description: 'Requests as rows: the method, the path, the status and the time it took.',
    built: 'ShellPage, SearchField, Select, DataTable, MethodTag, Badge',
  },
  {
    id: DASHBOARD_SCREENS.SETTINGS,
    title: 'Settings',
    description:
      'Nine tabs: usage, billing, team, security, integrations, the unsubscribe page, import, documents, general.',
    built: 'ShellPage, PageTabs, SettingsSection, SettingsRow, UsageMeter, DataTable, Dialog',
  },
  {
    id: DASHBOARD_SCREENS.PROFILE,
    title: 'Profile',
    description: 'Who is signed in, and three preferences: theme, animations and keystrokes.',
    built: 'ShellPage, SettingsSection, SettingsRow, SegmentedToggle, Switch',
  },
]

export const DASHBOARD_ASK_EMAIL_ID: string = 'em_04'

export const DASHBOARD_ASK_DOMAIN_ID: string = 'dom_02'
