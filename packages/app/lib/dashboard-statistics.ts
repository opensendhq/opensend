import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_STATISTICS_KIND_LABELS,
  DASHBOARD_STATISTICS_LOCALE,
  DASHBOARD_STATISTICS_POINT_LABELS,
  DASHBOARD_STATISTICS_SERIES,
  DASHBOARD_STATISTICS_TICKS,
  DASHBOARD_STATISTICS_TILES,
} from '@/constants/dashboard-statistics'
import {
  BUCKET_GRAIN_VALUES,
  CUSTOM_HOURLY_MAX_DAYS,
  RANGE_GRAIN_MS,
  TIME_PRESET_DAYS,
  TIME_RANGES,
} from '@repo/api/constants/ranges'
import {
  DASHBOARD_STATISTICS_DAYS_MAX,
  DASHBOARD_STATISTICS_POINTS_MAX,
} from '@repo/api/constants/dashboard-statistics'
import type { DashboardStatisticsView } from '@/types/interfaces/dashboard-statistics'
import { DASHBOARD_SUPPRESSION_LOOKS } from '@/constants/dashboard-suppressed-lists'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { DashboardApiStatistics } from '@/types/types/dashboard-api'
import type { BucketGrainValue } from '@repo/api/types/types/ranges'
import { valuesOf } from '@repo/api/constants/sets'

const dayMs = (): number => RANGE_GRAIN_MS[BUCKET_GRAIN_VALUES.DAY]

export const dashboardStatisticsDays = (time: TimeFilterValues): number => {
  if (time.range !== TIME_RANGES.CUSTOM) {
    return Math.min(TIME_PRESET_DAYS[time.range], DASHBOARD_STATISTICS_DAYS_MAX)
  }
  const from = Date.parse(time.from)
  const to = Date.parse(time.to)
  if (Number.isNaN(from) || Number.isNaN(to) || to < from) return 1
  return Math.round((to - from) / dayMs()) + 1
}

export const dashboardStatisticsGrains = (time: TimeFilterValues): BucketGrainValue[] => {
  const days = dashboardStatisticsDays(time)
  return valuesOf(BUCKET_GRAIN_VALUES).filter(
    (grain) => days * (dayMs() / RANGE_GRAIN_MS[grain]) <= DASHBOARD_STATISTICS_POINTS_MAX,
  )
}

export const dashboardStatisticsAutomaticGrain = (time: TimeFilterValues): BucketGrainValue =>
  dashboardStatisticsDays(time) <= CUSTOM_HOURLY_MAX_DAYS
    ? BUCKET_GRAIN_VALUES.HOUR
    : BUCKET_GRAIN_VALUES.DAY

export const dashboardStatisticsGrainOf = (
  time: TimeFilterValues,
  requested: string,
): BucketGrainValue =>
  dashboardStatisticsGrains(time).find((grain) => grain === requested) ??
  dashboardStatisticsAutomaticGrain(time)

const pointText = (start: string, format: Intl.DateTimeFormatOptions): string =>
  new Date(start).toLocaleString(DASHBOARD_STATISTICS_LOCALE, format)

export const dashboardStatisticsViewOf = (
  statistics: DashboardApiStatistics | undefined,
): DashboardStatisticsView => {
  const grain = statistics?.grain ?? BUCKET_GRAIN_VALUES.DAY
  const totals = statistics?.totals
  return {
    tiles: DASHBOARD_STATISTICS_TILES.map((tile) => ({
      id: tile.id,
      label: tile.label(),
      value: (totals?.[tile.id] ?? 0).toLocaleString(getLocale()),
      detail: totals ? tile.detail(totals) : '',
    })),
    series: DASHBOARD_STATISTICS_SERIES.map((entry, slot) => ({
      id: entry.id,
      label: entry.label(),
      total: totals?.[entry.id] ?? 0,
      slot,
      color: entry.color,
    })),
    rows: (statistics?.series ?? []).map((point) => ({
      tick: pointText(point.start, DASHBOARD_STATISTICS_TICKS[grain]),
      tooltipLabel: pointText(point.start, DASHBOARD_STATISTICS_POINT_LABELS[grain]),
      sent: point.sent,
      delivered: point.delivered,
      bounced: point.bounced,
      complained: point.complained,
      failed: point.failed,
    })),
    kinds: (statistics?.kinds ?? []).map((row) => ({
      id: row.kind,
      label: DASHBOARD_STATISTICS_KIND_LABELS[row.kind]?.(),
      value: row.sent,
    })),
    senders: (statistics?.senders ?? []).map((row) => ({
      id: row.address,
      label: row.address,
      value: row.sent,
    })),
    suppressed: (statistics?.suppressed ?? []).map((row) => ({
      id: row.reason,
      label: DASHBOARD_SUPPRESSION_LOOKS()[row.reason].label,
      value: row.addresses,
    })),
  }
}
