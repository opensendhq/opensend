import type {
  DesignSystemMetricsDomain,
  DesignSystemMetricsDomainRow,
  DesignSystemMetricsEventEntry,
  DesignSystemMetricsEvents,
  DesignSystemMetricsSteps,
  DesignSystemMetricsWindow,
} from '@/types/interfaces/design-system-metrics'
import { DATA_CELL_KINDS, DATA_COLUMN_ALIGNS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DesignSystemMetricsEvent } from '@/types/types/design-system-metrics'
import { DashboardMetricsRate } from '@/components/dashboard/dashboard-metrics-rate'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import type { TimeRange } from '@repo/api/types/types/ranges'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { m } from '@repo/messages/paraglide/messages'

export const DESIGN_SYSTEM_METRICS_EVENTS: DesignSystemMetricsEvents = {
  DELIVERED: 'delivered',
  OPENED: 'opened',
  CLICKED: 'clicked',
  BOUNCED: 'bounced',
  COMPLAINED: 'complained',
}

export const DESIGN_SYSTEM_METRICS_ENGAGEMENT: readonly DesignSystemMetricsEvent[] = [
  DESIGN_SYSTEM_METRICS_EVENTS.OPENED,
  DESIGN_SYSTEM_METRICS_EVENTS.CLICKED,
]

export const DESIGN_SYSTEM_METRICS_STEPS: DesignSystemMetricsSteps = {
  HOUR: 'hour',
  DAY: 'day',
  MONTH: 'month',
}

export const DESIGN_SYSTEM_METRICS_ALL: string = 'all'

export const DESIGN_SYSTEM_METRICS_EVENT_LIST: DesignSystemMetricsEventEntry[] = [
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED,
    label: () => m['dashboard.designSystemMetrics.eventList.delivered.label'](),
    color: '#30a46c',
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.OPENED,
    label: () => m['dashboard.designSystemMetrics.eventList.opened.label'](),
    color: '#3b9eff',
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.CLICKED,
    label: () => m['dashboard.designSystemMetrics.eventList.clicked.label'](),
    color: '#9e77ed',
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED,
    label: () => m['dashboard.designSystemMetrics.eventList.bounced.label'](),
    color: '#e5484d',
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED,
    label: () => m['dashboard.designSystemMetrics.eventList.complained.label'](),
    color: '#f5a524',
  },
]

export const DESIGN_SYSTEM_METRICS_DOMAINS: DesignSystemMetricsDomain[] = [
  {
    id: 'mail',
    name: 'mail.example.com',
    share: 0.74,
    rates: { delivered: 0.992, opened: 0.51, clicked: 0.17, bounced: 0.008, complained: 0.0004 },
  },
  {
    id: 'news',
    name: 'news.example.com',
    share: 0.23,
    rates: { delivered: 0.971, opened: 0.37, clicked: 0.09, bounced: 0.029, complained: 0.0021 },
  },
  {
    id: 'org',
    name: 'example.org',
    share: 0.03,
    rates: { delivered: 0.998, opened: 0.62, clicked: 0.21, bounced: 0.002, complained: 0 },
  },
]

export const DESIGN_SYSTEM_METRICS_WINDOWS: Record<TimeRange, DesignSystemMetricsWindow> = {
  [TIME_RANGES.TODAY]: {
    step: DESIGN_SYSTEM_METRICS_STEPS.HOUR,
    start: '2026-11-26T00:00:00',
    hint: 'Each hour of today',
    sent: [
      38, 22, 14, 9, 11, 26, 74, 162, 248, 301, 322, 296, 271, 284, 305, 289, 251, 214, 176, 139,
      112, 88, 61, 47,
    ],
  },
  [TIME_RANGES.WEEK]: {
    step: DESIGN_SYSTEM_METRICS_STEPS.DAY,
    start: '2026-11-20T00:00:00',
    hint: 'Each day of the last 7 days',
    sent: [4120, 2310, 1980, 4460, 4790, 4630, 3760],
  },
  [TIME_RANGES.MONTH]: {
    step: DESIGN_SYSTEM_METRICS_STEPS.DAY,
    start: '2026-10-28T00:00:00',
    hint: 'Each day of the last 30 days',
    sent: [
      3180, 3320, 3410, 1720, 1560, 3540, 3690, 3610, 3780, 3850, 1890, 1710, 3920, 4060, 3980,
      4110, 4230, 2040, 1830, 4180, 4320, 4270, 4410, 4120, 2310, 1980, 4460, 4790, 4630, 3760,
    ],
  },
  [TIME_RANGES.YEAR]: {
    step: DESIGN_SYSTEM_METRICS_STEPS.MONTH,
    start: '2025-12-01T00:00:00',
    hint: 'Each month of the last year',
    sent: [41200, 44800, 52300, 61700, 58900, 67400, 73100, 79600, 88200, 96500, 104300, 99800],
  },
  [TIME_RANGES.ALL]: {
    step: DESIGN_SYSTEM_METRICS_STEPS.MONTH,
    start: '2025-04-01T00:00:00',
    hint: 'Each month since the first email, in April 2025',
    sent: [
      1240, 3860, 7420, 11900, 16800, 22400, 29100, 35600, 41200, 44800, 52300, 61700, 58900, 67400,
      73100, 79600, 88200, 96500, 104300, 99800,
    ],
  },
  [TIME_RANGES.CUSTOM]: {
    step: DESIGN_SYSTEM_METRICS_STEPS.DAY,
    start: '2026-11-13T00:00:00',
    hint: 'Each day of the days you picked',
    sent: [3980, 4110, 4230, 2040, 1830, 4180, 4320, 4270, 4410, 4120, 2310, 1980, 4460, 4790],
  },
}

export const DESIGN_SYSTEM_METRICS_WOBBLE: number[] = [1, 0.96, 1.05, 0.98, 1.03, 0.94, 1.02]

export const DESIGN_SYSTEM_METRICS_CHART_HEIGHT: number = 300

export const DESIGN_SYSTEM_METRICS_BOUNCE_LIMIT = (): string =>
  m['dashboard.designSystemMetrics.bounceLimit']()

export const DESIGN_SYSTEM_METRICS_COMPLAINT_LIMIT = (): string =>
  m['dashboard.designSystemMetrics.complaintLimit']()

export const DESIGN_SYSTEM_METRICS_DOMAIN_COLUMNS =
  (): DataColumn<DesignSystemMetricsDomainRow>[] => [
    {
      id: 'domain',
      header: m['dashboard.designSystemMetrics.domainColumns.0.header'](),
      kind: DATA_CELL_KINDS.PRIMARY,
      cell: (row) => row.name,
    },
    {
      id: 'sent',
      header: m['dashboard.designSystemMetrics.domainColumns.1.header'](),
      align: DATA_COLUMN_ALIGNS.END,
      cell: (row) => <AnimatedNumber value={row.sent} />,
    },
    ...DESIGN_SYSTEM_METRICS_EVENT_LIST.map<DataColumn<DesignSystemMetricsDomainRow>>((event) => ({
      id: event.id,
      header: event.label(),
      align: DATA_COLUMN_ALIGNS.END,
      hideBelow:
        event.id === DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED ? undefined : DATA_HIDE_BELOWS.MD,
      cell: (row) => <DashboardMetricsRate event={event.id} value={row.rates[event.id]} />,
    })),
  ]
