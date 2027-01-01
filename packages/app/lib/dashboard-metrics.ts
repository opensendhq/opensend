import {
  DASHBOARD_METRICS_LABEL,
  DASHBOARD_METRICS_LOCALE,
  DASHBOARD_METRICS_TICK,
  DASHBOARD_METRICS_TODAY,
  DASHBOARD_RATE_SCALE,
  DASHBOARD_WEEKDAY_NAMES,
  DASHBOARD_WEEKDAY_ORDER,
  DASHBOARD_WEEKDAY_TICKS,
} from '@/constants/dashboard-metrics-days'
import {
  DESIGN_SYSTEM_METRICS_ALL,
  DESIGN_SYSTEM_METRICS_ENGAGEMENT,
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
} from '@/constants/design-system-metrics'
import type { DesignSystemMetricsEvent } from '@/types/types/design-system-metrics'
import type { DashboardMetricsView } from '@/types/interfaces/dashboard-live'
import type { StackRow, TimePoint } from '@repo/ui/types/types/analytics'
import type { DashboardApiMetrics } from '@/types/types/dashboard-api'
import { DASHBOARD_PERCENT } from '@/constants/dashboard-live'
import { m } from '@repo/messages/paraglide/messages'

const share = (part: number, whole: number): number => (whole > 0 ? part / whole : 0)

const percentOf = (part: number, whole: number): number =>
  Math.round(share(part, whole) * DASHBOARD_RATE_SCALE) / DASHBOARD_PERCENT

const dateOf = (day: string): Date => new Date(`${day}T00:00:00.000Z`)

const tickOf = (day: string): string =>
  dateOf(day).toLocaleDateString(DASHBOARD_METRICS_LOCALE, DASHBOARD_METRICS_TICK)

const labelOf = (day: string): string =>
  dateOf(day).toLocaleDateString(DASHBOARD_METRICS_LOCALE, DASHBOARD_METRICS_LABEL)

const rateSeries = (metrics: DashboardApiMetrics, event: DesignSystemMetricsEvent): TimePoint[] =>
  metrics.days.map((day) => ({
    day: dateOf(day.day).toISOString(),
    count: percentOf(day[event], day.sent),
    tick: tickOf(day.day),
    tooltipLabel: labelOf(day.day),
  }))

const weekdaysOf = (metrics: DashboardApiMetrics): StackRow[] =>
  DASHBOARD_WEEKDAY_ORDER.map((weekday) => {
    const days = metrics.days.filter((day) => dateOf(day.day).getUTCDay() === weekday)
    return {
      tick: DASHBOARD_WEEKDAY_TICKS()[weekday] ?? '',
      tooltipLabel: DASHBOARD_WEEKDAY_NAMES()[weekday] ?? '',
      delivered: days.reduce((sum, day) => sum + day.delivered, 0),
      opened: days.reduce((sum, day) => sum + day.opened, 0),
      bounced: days.reduce((sum, day) => sum + day.bounced, 0),
    }
  })

export const dashboardMetricsShown = (id: string, uncounted: boolean): boolean =>
  !uncounted || DESIGN_SYSTEM_METRICS_ENGAGEMENT.every((event) => event !== id)

export const dashboardMetricsViewOf = (
  metrics: DashboardApiMetrics | undefined,
  eventId: string,
  uncounted = false,
): DashboardMetricsView => {
  const days = metrics?.days ?? []
  const totals = metrics?.totals
  const events = DESIGN_SYSTEM_METRICS_EVENT_LIST.filter(
    (event) =>
      dashboardMetricsShown(event.id, uncounted) &&
      (eventId === DESIGN_SYSTEM_METRICS_ALL || event.id === eventId),
  )
  const weekdays = metrics ? weekdaysOf(metrics) : []
  const totalOf = (key: string): number =>
    weekdays.reduce((sum, row) => sum + Number(row[key] ?? 0), 0)

  return {
    hint:
      days.length > 1
        ? m['dashboard.metrics.eachOfTheLast']({ count: days.length })
        : DASHBOARD_METRICS_TODAY(),
    rows: days.map((day) =>
      events.reduce<StackRow>(
        (row, event) => {
          row[event.id] = day[event.id]
          return row
        },
        { tick: tickOf(day.day), tooltipLabel: labelOf(day.day) },
      ),
    ),
    series: events.map((event, slot) => ({
      id: event.id,
      label: event.label(),
      total: totals?.[event.id] ?? 0,
      slot,
      color: event.color,
    })),
    totals: {
      sent: totals?.sent ?? 0,
      events: {
        delivered: totals?.delivered ?? 0,
        opened: totals?.opened ?? 0,
        clicked: totals?.clicked ?? 0,
        bounced: totals?.bounced ?? 0,
        complained: totals?.complained ?? 0,
      },
    },
    domains: (metrics?.domains ?? []).map((domain) => ({
      id: domain.domain,
      name: domain.domain,
      sent: domain.sent,
      rates: {
        delivered: share(domain.delivered, domain.sent),
        opened: share(domain.opened, domain.delivered),
        clicked: share(domain.clicked, domain.delivered),
        bounced: share(domain.bounced, domain.sent),
        complained: share(domain.complained, domain.sent),
      },
    })),
    bounceRate: metrics ? rateSeries(metrics, DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED) : [],
    complaintRate: metrics ? rateSeries(metrics, DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED) : [],
    weekdays,
    weekdaySeries: [
      {
        id: 'delivered',
        label: m['dashboard.metrics.delivered'](),
        total: totalOf('delivered'),
        slot: 0,
      },
      { id: 'opened', label: m['dashboard.metrics.opened'](), total: totalOf('opened'), slot: 1 },
      {
        id: 'bounced',
        label: m['dashboard.metrics.bounced'](),
        total: totalOf('bounced'),
        slot: 2,
      },
    ].filter(({ id }) => dashboardMetricsShown(id, uncounted)),
    ranked: (metrics?.domains ?? []).map((domain) => ({
      id: domain.domain,
      label: domain.domain,
      value: domain.sent,
    })),
  }
}
