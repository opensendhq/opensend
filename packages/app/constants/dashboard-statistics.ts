import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_STATISTICS_KINDS,
  DASHBOARD_STATISTICS_TAG_LIST_SEPARATOR,
} from '@repo/api/constants/dashboard-statistics'
import type {
  DashboardStatisticsSeriesEntry,
  DashboardStatisticsTileEntry,
} from '@/types/interfaces/dashboard-statistics'
import {
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
} from '@/constants/design-system-metrics'
import { DASHBOARD_METRICS_TABS, DASHBOARD_METRICS_TAB_PARAM } from '@/constants/dashboard-tabs'
import type { DashboardStatisticsKind } from '@repo/api/types/types/dashboard-statistics'
import type { DashboardMetricsTab } from '@/types/types/dashboard-statistics'
import type { DataTableSlot, PageTabItem } from '@repo/ui/types/types/ui'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import type { SelectCustom } from '@repo/ui/types/interfaces/select'
import type { BucketGrainValue } from '@repo/api/types/types/ranges'
import { designSystemPercent } from '@/lib/design-system-metrics'
import { BUCKET_GRAIN_VALUES } from '@repo/api/constants/ranges'
import { ChartLine, Funnel, Gauge } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const dashboardMetricsPath = (tab: DashboardMetricsTab): string =>
  tab === DASHBOARD_METRICS_TABS.METRICS
    ? dashboardPath(DASHBOARD_SCREENS.METRICS)
    : `${dashboardPath(DASHBOARD_SCREENS.METRICS)}?${DASHBOARD_METRICS_TAB_PARAM}=${tab}`

export const DASHBOARD_METRICS_TAB_ITEMS = (): PageTabItem<DashboardMetricsTab>[] => [
  {
    value: DASHBOARD_METRICS_TABS.METRICS,
    label: m['dashboard.statistics.metricsTabItems.metrics.label'](),
    icon: ChartLine,
    href: dashboardMetricsPath(DASHBOARD_METRICS_TABS.METRICS),
  },
  {
    value: DASHBOARD_METRICS_TABS.STATISTICS,
    label: m['dashboard.statistics.metricsTabItems.statistics.label'](),
    icon: Gauge,
    href: dashboardMetricsPath(DASHBOARD_METRICS_TABS.STATISTICS),
  },
]

export const DASHBOARD_METRICS_TABS_LABEL = (): string =>
  m['dashboard.statistics.metricsTabsLabel']()

export const DASHBOARD_METRICS_DESCRIPTION = (): string =>
  m['dashboard.statistics.metricsDescription']()

export const DASHBOARD_STATISTICS_NOTE = (): string => m['dashboard.statistics.note']()

export const DASHBOARD_STATISTICS_CONTENT_LABEL = (): string =>
  m['dashboard.statistics.contentLabel']()

export const DASHBOARD_STATISTICS_DATES_LABEL = (): string => m['dashboard.statistics.datesLabel']()

export const DASHBOARD_STATISTICS_SENDER_LABEL = (): string =>
  m['dashboard.statistics.senderLabel']()

export const DASHBOARD_STATISTICS_RECIPIENT_LABEL = (): string =>
  m['dashboard.statistics.recipientLabel']()

export const DASHBOARD_STATISTICS_TAG_LABEL = (): string => m['dashboard.statistics.tagLabel']()

export const DASHBOARD_STATISTICS_GRAIN_LABEL = (): string => m['dashboard.statistics.grainLabel']()

export const DASHBOARD_STATISTICS_ANY: string = '*'

export const DASHBOARD_STATISTICS_ANY_SENDER = (): string => m['dashboard.statistics.anySender']()

export const DASHBOARD_STATISTICS_ANY_RECIPIENT = (): string =>
  m['dashboard.statistics.anyRecipient']()

export const DASHBOARD_STATISTICS_ANY_TAG = (): string => m['dashboard.statistics.anyTag']()

export const DASHBOARD_STATISTICS_GRAIN_LABELS: Record<BucketGrainValue, () => string> = {
  [BUCKET_GRAIN_VALUES.MINUTE]: () => m['dashboard.statistics.grainLabels.minute'](),
  [BUCKET_GRAIN_VALUES.HOUR]: () => m['dashboard.statistics.grainLabels.hour'](),
  [BUCKET_GRAIN_VALUES.DAY]: () => m['dashboard.statistics.grainLabels.day'](),
}

export const DASHBOARD_STATISTICS_CHART_TITLE = (): string => m['dashboard.statistics.chartTitle']()

export const DASHBOARD_STATISTICS_CHART_HINTS: Record<BucketGrainValue, () => string> = {
  [BUCKET_GRAIN_VALUES.MINUTE]: () => m['dashboard.statistics.chartHints.minute'](),
  [BUCKET_GRAIN_VALUES.HOUR]: () => m['dashboard.statistics.chartHints.hour'](),
  [BUCKET_GRAIN_VALUES.DAY]: () => m['dashboard.statistics.chartHints.day'](),
}

export const DASHBOARD_STATISTICS_KINDS_TITLE = (): string => m['dashboard.statistics.kindsTitle']()

export const DASHBOARD_STATISTICS_KINDS_HINT = (): string => m['dashboard.statistics.kindsHint']()

export const DASHBOARD_STATISTICS_SENDERS_TITLE = (): string =>
  m['dashboard.statistics.sendersTitle']()

export const DASHBOARD_STATISTICS_SENDERS_HINT = (): string =>
  m['dashboard.statistics.sendersHint']()

export const DASHBOARD_STATISTICS_SUPPRESSED_TITLE = (): string =>
  m['dashboard.statistics.suppressedTitle']()

export const DASHBOARD_STATISTICS_SUPPRESSED_HINT = (): string =>
  m['dashboard.statistics.suppressedHint']()

export const DASHBOARD_STATISTICS_KIND_LABELS: Record<DashboardStatisticsKind, () => string> = {
  [DASHBOARD_STATISTICS_KINDS.TRANSACTIONAL]: () =>
    m['dashboard.statistics.kindLabels.transactional'](),
  [DASHBOARD_STATISTICS_KINDS.MARKETING]: () => m['dashboard.statistics.kindLabels.marketing'](),
}

export const DASHBOARD_STATISTICS_TILES: DashboardStatisticsTileEntry[] = [
  {
    id: 'sent',
    label: () => m['dashboard.statistics.tiles.sent.label'](),
    detail: (totals) =>
      totals.recipients === 1
        ? m['dashboard.statistics.tiles.sent.detail']({
            recipients: totals.recipients.toLocaleString(getLocale()),
          })
        : m['dashboard.statistics.tiles.sent.detail2']({
            recipients: totals.recipients.toLocaleString(getLocale()),
          }),
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED,
    label: () => m['dashboard.statistics.tiles.delivered.label'](),
    detail: (totals) =>
      m['dashboard.statistics.tiles.delivered.detail']({
        percent: designSystemPercent(
          totals.recipients > 0 ? totals.delivered / totals.recipients : 0,
        ),
      }),
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED,
    label: () => m['dashboard.statistics.tiles.bounced.label'](),
    detail: (totals) =>
      m['dashboard.statistics.tiles.bounced.detail']({
        failed: totals.failed.toLocaleString(getLocale()),
        uncertain: totals.uncertain.toLocaleString(getLocale()),
      }),
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED,
    label: () => m['dashboard.statistics.tiles.complained.label'](),
    detail: (totals) =>
      m['dashboard.statistics.tiles.complained.detail']({
        pending: totals.pending.toLocaleString(getLocale()),
      }),
  },
]

const eventColor = (id: string): DashboardStatisticsSeriesEntry['color'] =>
  DESIGN_SYSTEM_METRICS_EVENT_LIST.find((event) => event.id === id)?.color

export const DASHBOARD_STATISTICS_SERIES: DashboardStatisticsSeriesEntry[] = [
  { id: 'sent', label: () => m['dashboard.statistics.series.sent.label']() },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED,
    label: () => m['dashboard.statistics.series.delivered.label'](),
    color: eventColor(DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED),
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED,
    label: () => m['dashboard.statistics.series.bounced.label'](),
    color: eventColor(DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED),
  },
  {
    id: DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED,
    label: () => m['dashboard.statistics.series.complained.label'](),
    color: eventColor(DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED),
  },
  { id: 'failed', label: () => m['dashboard.statistics.series.failed.label']() },
]

export const DASHBOARD_STATISTICS_LOCALE: string = 'en'

export const DASHBOARD_STATISTICS_TICKS: Record<BucketGrainValue, Intl.DateTimeFormatOptions> = {
  [BUCKET_GRAIN_VALUES.MINUTE]: {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  },
  [BUCKET_GRAIN_VALUES.HOUR]: {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  },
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

export const DASHBOARD_STATISTICS_TAG_ENTRY: SelectCustom = {
  normalize: (text) =>
    text
      .split(DASHBOARD_STATISTICS_TAG_LIST_SEPARATOR)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .join(DASHBOARD_STATISTICS_TAG_LIST_SEPARATOR),
}

export const DASHBOARD_STATISTICS_OFF = (): DataTableSlot => ({
  icon: Gauge,
  title: m['dashboard.statistics.off.title'](),
  description: m['dashboard.statistics.off.description'](),
})

export const DASHBOARD_STATISTICS_NONE = (): DataTableSlot => ({
  icon: Gauge,
  title: m['dashboard.statistics.none.title'](),
  description: m['dashboard.statistics.none.description'](),
})

export const DASHBOARD_STATISTICS_NO_MATCH = (): DataTableSlot => ({
  icon: Funnel,
  title: m['dashboard.statistics.noMatch.title'](),
  description: m['dashboard.statistics.noMatch.description'](),
})

export const DASHBOARD_STATISTICS_NONE_LISTED = (): DataTableSlot => ({
  icon: Gauge,
  title: m['dashboard.statistics.noneListed.title'](),
  description: m['dashboard.statistics.noneListed.description'](),
})

export const DASHBOARD_STATISTICS_NOT_KEPT = (): DataTableSlot => ({
  icon: Funnel,
  title: m['dashboard.statistics.notKept.title'](),
  description: m['dashboard.statistics.notKept.description'](),
})
