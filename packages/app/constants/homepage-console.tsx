import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_AUTOMATIONS_DESCRIPTION,
  DASHBOARD_TEMPLATES_DESCRIPTION,
} from '@/constants/dashboard-list-copy'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
} from '@/constants/design-system-metrics'
import { HOMEPAGE_HERO_ROWS } from '@/constants/homepage'
import { SITE_INBOUND_EMAIL_TO } from '@/constants/site-inbound-mail'
import { SITE_INBOXES_NAME } from '@/constants/site-inboxes-mail'
import type {
  HomepageConsoleViews,
  HomepageEmailRow,
  HomepageRecordRow,
} from '@/types/interfaces/homepage'
import type { DashboardScreen } from '@/types/types/dashboard'
import type { DesignSystemMetricsEvent } from '@/types/types/design-system-metrics'
import type { HomepageConsoleView } from '@/types/types/homepage'
import { ChartLine, EnvelopeSimple, Globe, Layout, Tray, TreeStructure } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { DataColumn, SegmentedTabItem } from '@repo/ui/types/types/ui'

export const HOMEPAGE_CONSOLE_VIEWS: HomepageConsoleViews = {
  METRICS: 'metrics',
  EMAILS: 'emails',
  INBOXES: 'inboxes',
  TEMPLATES: 'templates',
  AUTOMATIONS: 'automations',
  DOMAINS: 'domains',
}

export const HOMEPAGE_CONSOLE_DEFAULT_VIEW: HomepageConsoleView = HOMEPAGE_CONSOLE_VIEWS.EMAILS

export const HOMEPAGE_CONSOLE_SCREENS: Record<HomepageConsoleView, DashboardScreen> = {
  [HOMEPAGE_CONSOLE_VIEWS.METRICS]: DASHBOARD_SCREENS.METRICS,
  [HOMEPAGE_CONSOLE_VIEWS.EMAILS]: DASHBOARD_SCREENS.EMAILS,
  [HOMEPAGE_CONSOLE_VIEWS.INBOXES]: DASHBOARD_SCREENS.INBOXES,
  [HOMEPAGE_CONSOLE_VIEWS.TEMPLATES]: DASHBOARD_SCREENS.TEMPLATES,
  [HOMEPAGE_CONSOLE_VIEWS.AUTOMATIONS]: DASHBOARD_SCREENS.AUTOMATIONS,
  [HOMEPAGE_CONSOLE_VIEWS.DOMAINS]: DASHBOARD_SCREENS.DOMAINS,
}

export const HOMEPAGE_CONSOLE_TABS = (): SegmentedTabItem<HomepageConsoleView>[] => [
  {
    value: HOMEPAGE_CONSOLE_VIEWS.EMAILS,
    label: DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.EMAILS]?.(),
    icon: EnvelopeSimple,
  },
  {
    value: HOMEPAGE_CONSOLE_VIEWS.INBOXES,
    label: DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.INBOXES]?.(),
    icon: Tray,
  },
  {
    value: HOMEPAGE_CONSOLE_VIEWS.TEMPLATES,
    label: DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.TEMPLATES]?.(),
    icon: Layout,
  },
  {
    value: HOMEPAGE_CONSOLE_VIEWS.AUTOMATIONS,
    label: DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.AUTOMATIONS]?.(),
    icon: TreeStructure,
  },
  {
    value: HOMEPAGE_CONSOLE_VIEWS.METRICS,
    label: DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.METRICS]?.(),
    icon: ChartLine,
  },
  {
    value: HOMEPAGE_CONSOLE_VIEWS.DOMAINS,
    label: DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.DOMAINS]?.(),
    icon: Globe,
  },
]

export const HOMEPAGE_CONSOLE_DOMAIN: string = 'mail.example.com'

export const HOMEPAGE_CONSOLE_TITLES: Partial<Record<HomepageConsoleView, string>> = {
  [HOMEPAGE_CONSOLE_VIEWS.INBOXES]: SITE_INBOXES_NAME,
  [HOMEPAGE_CONSOLE_VIEWS.DOMAINS]: HOMEPAGE_CONSOLE_DOMAIN,
}

export const HOMEPAGE_CONSOLE_DESCRIPTIONS: Record<HomepageConsoleView, () => string> = {
  [HOMEPAGE_CONSOLE_VIEWS.METRICS]: () => m['homepage.console.metricsDescription'](),
  [HOMEPAGE_CONSOLE_VIEWS.EMAILS]: () => m['homepage.console.emailsDescription'](),
  [HOMEPAGE_CONSOLE_VIEWS.INBOXES]: () => SITE_INBOUND_EMAIL_TO,
  [HOMEPAGE_CONSOLE_VIEWS.TEMPLATES]: DASHBOARD_TEMPLATES_DESCRIPTION,
  [HOMEPAGE_CONSOLE_VIEWS.AUTOMATIONS]: DASHBOARD_AUTOMATIONS_DESCRIPTION,
  [HOMEPAGE_CONSOLE_VIEWS.DOMAINS]: () => m['homepage.console.domainsDescription'](),
}

export const HOMEPAGE_CONSOLE_CHART_HEIGHT: number = 210

export const HOMEPAGE_EMAIL_ROWS: HomepageEmailRow[] = [
  {
    id: 'em_01',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    tone: TIMELINE_TONES.SUCCESS,
    status: () => m['homepage.console.statusDelivered'](),
    sent: () => m['homepage.console.sentMinutes']({ count: 2 }),
  },
  {
    id: 'em_02',
    to: 'grace@example.com',
    subject: 'Confirm your new address',
    tone: TIMELINE_TONES.INFO,
    status: () => m['homepage.console.statusOpened'](),
    sent: () => m['homepage.console.sentMinutes']({ count: 14 }),
  },
  {
    id: 'em_03',
    to: 'linus@example.org',
    subject: 'Weekly delivery report',
    tone: TIMELINE_TONES.WARNING,
    status: () => m['homepage.console.statusDelayed'](),
    sent: () => m['homepage.console.sentHour'](),
  },
  {
    id: 'em_04',
    to: 'margaret@example.net',
    subject: 'Welcome aboard',
    tone: TIMELINE_TONES.DANGER,
    status: () => m['homepage.console.statusBounced'](),
    sent: () => m['homepage.console.sentHours']({ count: 3 }),
  },
  {
    id: 'em_05',
    to: 'alan@example.com',
    subject: 'Reset your password',
    tone: TIMELINE_TONES.SUCCESS,
    status: () => m['homepage.console.statusDelivered'](),
    sent: () => m['homepage.console.sentHours']({ count: 5 }),
  },
  {
    id: 'em_06',
    to: 'katherine@example.org',
    subject: 'Your invoice is ready',
    tone: TIMELINE_TONES.INFO,
    status: () => m['homepage.console.statusOpened'](),
    sent: () => m['homepage.console.sentHours']({ count: 8 }),
  },
  {
    id: 'em_07',
    to: 'dennis@example.com',
    subject: 'Two new sign-ins this week',
    tone: TIMELINE_TONES.SUCCESS,
    status: () => m['homepage.console.statusDelivered'](),
    sent: () => m['homepage.console.sentYesterday'](),
  },
  {
    id: 'em_08',
    to: 'barbara@example.net',
    subject: 'Welcome aboard',
    tone: TIMELINE_TONES.NEUTRAL,
    status: () => m['homepage.console.statusQueued'](),
    sent: () => m['homepage.console.sentYesterday'](),
  },
]

export const HOMEPAGE_EMAIL_COLUMNS = (): DataColumn<HomepageEmailRow>[] => [
  {
    id: 'to',
    header: m['homepage.console.emailsTo'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.to,
  },
  {
    id: 'status',
    header: m['homepage.console.emailsStatus'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.tone}>{row.status()}</Badge>,
  },
  {
    id: 'subject',
    header: m['homepage.console.emailsSubject'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.subject,
    cell: (row) => row.subject,
  },
  {
    id: 'sent',
    header: m['homepage.console.emailsSent'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.sent(),
    cell: (row) => row.sent(),
  },
]

export const HOMEPAGE_RECORD_ROWS: HomepageRecordRow[] = [
  {
    id: 'mx',
    type: 'MX',
    name: 'send',
    value: 'feedback-smtp.us-east-1.example.net',
    tone: TIMELINE_TONES.SUCCESS,
    status: () => m['homepage.console.recordVerified'](),
  },
  {
    id: 'spf',
    type: 'TXT',
    name: 'send',
    value: 'v=spf1 include:example.net ~all',
    tone: TIMELINE_TONES.SUCCESS,
    status: () => m['homepage.console.recordVerified'](),
  },
  {
    id: 'dkim',
    type: 'TXT',
    name: 'key._domainkey',
    value: 'p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8',
    tone: TIMELINE_TONES.SUCCESS,
    status: () => m['homepage.console.recordVerified'](),
  },
  {
    id: 'dmarc',
    type: 'TXT',
    name: '_dmarc',
    value: 'v=DMARC1; p=none;',
    tone: TIMELINE_TONES.WARNING,
    status: () => m['homepage.console.recordPending'](),
  },
]

export const HOMEPAGE_DOMAIN_HISTORY = (): TimelineItem[] => [
  {
    id: 'added',
    title: m['homepage.console.historyAdded'](),
    time: '12 Nov, 09:14',
    tone: TIMELINE_TONES.NEUTRAL,
  },
  {
    id: 'spf',
    title: m['homepage.console.historySpf'](),
    time: '12 Nov, 09:21',
    tone: TIMELINE_TONES.SUCCESS,
  },
  {
    id: 'dkim',
    title: m['homepage.console.historyDkim'](),
    time: '12 Nov, 09:26',
    tone: TIMELINE_TONES.SUCCESS,
  },
  {
    id: 'dmarc',
    title: m['homepage.console.historyDmarc'](),
    time: '25 Nov, 14:00',
    tone: TIMELINE_TONES.WARNING,
  },
]

export const HOMEPAGE_RECORD_COLUMNS = (): DataColumn<HomepageRecordRow>[] => [
  {
    id: 'type',
    header: m['homepage.console.domainsType'](),
    kind: DATA_CELL_KINDS.MONO,
    cell: (row) => row.type,
  },
  {
    id: 'name',
    header: m['homepage.console.domainsName'](),
    kind: DATA_CELL_KINDS.MONO,
    cell: (row) => row.name,
  },
  {
    id: 'value',
    header: m['homepage.console.domainsValue'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.value,
  },
  {
    id: 'status',
    header: m['homepage.console.domainsStatus'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.tone}>{row.status()}</Badge>,
  },
]

export const HOMEPAGE_API_EMAIL_ID: string = 'em_02c41d09b7e4'

export const HOMEPAGE_API_DOMAIN_ID: string = 'dom_02'

export const HOMEPAGE_HERO_SPAN: number = HOMEPAGE_EMAIL_ROWS.length * HOMEPAGE_HERO_ROWS

export const HOMEPAGE_CONSOLE_EVENTS: DesignSystemMetricsEvent[] =
  DESIGN_SYSTEM_METRICS_EVENT_LIST.map((entry) => entry.id)

export const HOMEPAGE_EVENT_LABELS: Record<DesignSystemMetricsEvent, () => string> = {
  [DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED]: () => m['homepage.console.statusDelivered'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.OPENED]: () => m['homepage.console.statusOpened'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.CLICKED]: () => m['homepage.console.statusClicked'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED]: () => m['homepage.console.statusBounced'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED]: () => m['homepage.console.statusComplained'](),
}
