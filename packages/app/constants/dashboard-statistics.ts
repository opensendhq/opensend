import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import {
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
} from '@/constants/design-system-metrics'
import { designSystemPercent } from '@/lib/design-system-metrics'
import type {
  DashboardMetricsTabs,
  DashboardStatisticsSeriesEntry,
  DashboardStatisticsTileEntry,
} from '@/types/interfaces/dashboard-statistics'
import type { DashboardMetricsTab } from '@/types/types/dashboard-statistics'
import { ChartLine, Funnel, Gauge } from '@phosphor-icons/react'
import { DASHBOARD_STATISTICS_KINDS } from '@repo/api/constants/dashboard-statistics'
import { BUCKET_GRAIN_VALUES } from '@repo/api/constants/ranges'
import type { DashboardStatisticsKind } from '@repo/api/types/types/dashboard-statistics'
import type { BucketGrainValue } from '@repo/api/types/types/ranges'
import type { SelectCustom } from '@repo/ui/types/interfaces/select'
import type { DataTableSlot, PageTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_METRICS_TABS: DashboardMetricsTabs = {
  METRICS: 'metrics',
  STATISTICS: 'statistics',
}

export const DASHBOARD_METRICS_TAB_PARAM: string = 'tab'

export const dashboardMetricsPath = (tab: DashboardMetricsTab): string =>
  tab === DASHBOARD_METRICS_TABS.METRICS
    ? dashboardPath(DASHBOARD_SCREENS.METRICS)
    : `${dashboardPath(DASHBOARD_SCREENS.METRICS)}?${DASHBOARD_METRICS_TAB_PARAM}=${tab}`

export const DASHBOARD_METRICS_TAB_ITEMS: PageTabItem<DashboardMetricsTab>[] = [
  {
    value: DASHBOARD_METRICS_TABS.METRICS,
    label: 'Metrics',
    icon: ChartLine,
    href: dashboardMetricsPath(DASHBOARD_METRICS_TABS.METRICS),
  },
  {
    value: DASHBOARD_METRICS_TABS.STATISTICS,
    label: 'Platform statistics',
    icon: Gauge,
    href: dashboardMetricsPath(DASHBOARD_METRICS_TABS.STATISTICS),
  },
]

export const DASHBOARD_METRICS_TABS_LABEL: string = 'Metrics and platform statistics'

export const DASHBOARD_METRICS_DESCRIPTION: string = 'Volume, delivery and engagement over time.'

export const DASHBOARD_STATISTICS_NOTE: string =
  'Metrics count the events of your emails, and these statistics are what the sending platform measured.'

export const DASHBOARD_STATISTICS_CONTENT_LABEL: string = 'Platform statistics'

export const DASHBOARD_STATISTICS_DATES_LABEL: string = 'Dates'

export const DASHBOARD_STATISTICS_SENDER_LABEL: string = 'Sender'

export const DASHBOARD_STATISTICS_RECIPIENT_LABEL: string = 'Recipient'

export const DASHBOARD_STATISTICS_TAG_LABEL: string = 'Tag'

export const DASHBOARD_STATISTICS_GRAIN_LABEL: string = 'Points'

export const DASHBOARD_STATISTICS_ANY: string = '*'

export const DASHBOARD_STATISTICS_ANY_SENDER: string = 'All senders'

export const DASHBOARD_STATISTICS_ANY_RECIPIENT: string = 'All recipients'

export const DASHBOARD_STATISTICS_ANY_TAG: string = 'All tags'

export const DASHBOARD_STATISTICS_GRAIN_LABELS: Record<BucketGrainValue, string> = {
  [BUCKET_GRAIN_VALUES.MINUTE]: 'By minute',
  [BUCKET_GRAIN_VALUES.HOUR]: 'By hour',
  [BUCKET_GRAIN_VALUES.DAY]: 'By day',
}

export const DASHBOARD_STATISTICS_CHART_TITLE: string = 'Accepted and delivered'

export const DASHBOARD_STATISTICS_CHART_HINTS: Record<BucketGrainValue, string> = {
  [BUCKET_GRAIN_VALUES.MINUTE]: 'Each minute of the period',
  [BUCKET_GRAIN_VALUES.HOUR]: 'Each hour of the period',
  [BUCKET_GRAIN_VALUES.DAY]: 'Each day of the period',
}

export const DASHBOARD_STATISTICS_KINDS_TITLE: string = 'By kind'

export const DASHBOARD_STATISTICS_KINDS_HINT: string = 'Transactional and marketing emails'

export const DASHBOARD_STATISTICS_SENDERS_TITLE: string = 'By sender'

export const DASHBOARD_STATISTICS_SENDERS_HINT: string = 'The addresses that sent the most'

export const DASHBOARD_STATISTICS_SUPPRESSED_TITLE: string = 'On the suppression list'

export const DASHBOARD_STATISTICS_SUPPRESSED_HINT: string = 'Now, whatever the period'

export const DASHBOARD_STATISTICS_KIND_LABELS: Record<DashboardStatisticsKind, string> = {
  [DASHBOARD_STATISTICS_KINDS.TRANSACTIONAL]: 'Transactional',
  [DASHBOARD_STATISTICS_KINDS.MARKETING]: 'Marketing',
}

export const DASHBOARD_STATISTICS_TILES: DashboardStatisticsTileEntry[] = [
  {
    id: 'sent',
    label: 'Accepted',
    detail: (totals) =>
      `To ${totals.recipients.toLocaleString()} ${totals.recipients === 1 ? 'recipient' : 'recipients'}`,
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED,
    label: 'Delivered',
    detail: (totals) =>
      `${designSystemPercent(totals.recipients > 0 ? totals.delivered / totals.recipients : 0)} of recipients`,
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED,
    label: 'Bounced',
    detail: (totals) =>
      `${totals.failed.toLocaleString()} failed, ${totals.uncertain.toLocaleString()} uncertain`,
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED,
    label: 'Complaints',
    detail: (totals) => `${totals.pending.toLocaleString()} still waiting for an answer`,
  },
]

const eventColor = (id: string): DashboardStatisticsSeriesEntry['color'] =>
  DESIGN_SYSTEM_METRICS_EVENT_LIST.find((event) => event.id === id)?.color

export const DASHBOARD_STATISTICS_SERIES: DashboardStatisticsSeriesEntry[] = [
  { id: 'sent', label: 'Accepted' },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED,
    label: 'Delivered',
    color: eventColor(DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED),
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED,
    label: 'Bounced',
    color: eventColor(DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED),
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED,
    label: 'Complained',
    color: eventColor(DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED),
  },
  { id: 'failed', label: 'Failed' },
]

export const DASHBOARD_STATISTICS_LOCALE: string = 'en'

export const DASHBOARD_STATISTICS_TICKS: Record<BucketGrainValue, Intl.DateTimeFormatOptions> = {
  [BUCKET_GRAIN_VALUES.MINUTE]: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' },
  [BUCKET_GRAIN_VALUES.HOUR]: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' },
  [BUCKET_GRAIN_VALUES.DAY]: { month: 'short', day: 'numeric', timeZone: 'UTC' },
}

export const DASHBOARD_STATISTICS_POINT_LABELS: Record<
  BucketGrainValue,
  Intl.DateTimeFormatOptions
> = {
  [BUCKET_GRAIN_VALUES.MINUTE]: {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  },
  [BUCKET_GRAIN_VALUES.HOUR]: {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  },
  [BUCKET_GRAIN_VALUES.DAY]: { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' },
}

export const DASHBOARD_STATISTICS_CHART_HEIGHT: number = 300

export const DASHBOARD_METRICS_TILES_CLASS: string = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4'

export const DASHBOARD_STATISTICS_PANELS_CLASS: string = 'grid gap-4 lg:grid-cols-3'

export const DASHBOARD_STATISTICS_CHART_SKELETON_CLASS: string = 'h-[300px] w-full rounded-xl'

export const DASHBOARD_STATISTICS_LIST_SKELETON_CLASS: string = 'h-24 w-full rounded-xl'

export const DASHBOARD_STATISTICS_ADDRESS_ENTRY: SelectCustom = {
  normalize: (text) => text.trim().toLowerCase(),
}

export const DASHBOARD_STATISTICS_OFF: DataTableSlot = {
  icon: Gauge,
  title: 'Statistics not available',
  description: 'They need a sending platform linked to this workspace alone.',
}

export const DASHBOARD_STATISTICS_NONE: DataTableSlot = {
  icon: Gauge,
  title: 'Nothing sent in this period',
  description: 'What the platform measures shows up here.',
}

export const DASHBOARD_STATISTICS_NO_MATCH: DataTableSlot = {
  icon: Funnel,
  title: 'No emails match these filters',
  description: 'Try another sender, recipient or tag.',
}

export const DASHBOARD_STATISTICS_NOT_KEPT: DataTableSlot = {
  icon: Funnel,
  title: 'Not kept by these filters',
  description: 'Clear the sender, recipient and tag to see it.',
}
