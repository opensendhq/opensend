import {
  DESIGN_SYSTEM_METRICS_ALL,
  DESIGN_SYSTEM_METRICS_DOMAINS,
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
  DESIGN_SYSTEM_METRICS_STEPS,
  DESIGN_SYSTEM_METRICS_WINDOWS,
  DESIGN_SYSTEM_METRICS_WOBBLE,
} from '@/constants/design-system-metrics'
import type {
  DesignSystemMetricsDomain,
  DesignSystemMetricsView,
  DesignSystemMetricsWindow,
} from '@/types/interfaces/design-system-metrics'
import type { DesignSystemMetricsEvent } from '@/types/types/design-system-metrics'
import type { TimeRange } from '@repo/api/types/types/ranges'
import type { StackRow, TimePoint } from '@repo/ui/types/types/analytics'

export const designSystemPercent = (share: number): string => {
  const percent = share * 100
  if (percent === 0) return '0%'
  return `${percent < 1 ? percent.toFixed(2) : percent.toFixed(1)}%`
}

const momentOf = (window: DesignSystemMetricsWindow, index: number): Date => {
  const moment = new Date(window.start)
  if (window.step === DESIGN_SYSTEM_METRICS_STEPS.HOUR) moment.setHours(moment.getHours() + index)
  else if (window.step === DESIGN_SYSTEM_METRICS_STEPS.DAY) moment.setDate(moment.getDate() + index)
  else moment.setMonth(moment.getMonth() + index)
  return moment
}

const tickOf = (window: DesignSystemMetricsWindow, moment: Date): string => {
  if (window.step === DESIGN_SYSTEM_METRICS_STEPS.HOUR) {
    return moment.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hour12: false })
  }
  if (window.step === DESIGN_SYSTEM_METRICS_STEPS.DAY) {
    return moment.toLocaleDateString('en', { month: 'short', day: 'numeric' })
  }
  return moment.toLocaleDateString('en', { month: 'short', year: '2-digit' })
}

const labelOf = (window: DesignSystemMetricsWindow, moment: Date): string => {
  if (window.step === DESIGN_SYSTEM_METRICS_STEPS.HOUR) {
    return moment.toLocaleString('en', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
  }
  if (window.step === DESIGN_SYSTEM_METRICS_STEPS.DAY) {
    return moment.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })
  }
  return moment.toLocaleDateString('en', { month: 'long', year: 'numeric' })
}

const sentBy = (
  window: DesignSystemMetricsWindow,
  domain: DesignSystemMetricsDomain,
  position: number,
  index: number,
): number => {
  const wobble =
    DESIGN_SYSTEM_METRICS_WOBBLE[(index * 3 + position * 2) % DESIGN_SYSTEM_METRICS_WOBBLE.length] ??
    1
  return Math.round((window.sent[index] ?? 0) * domain.share * wobble)
}

const sumOf = (values: number[]): number => values.reduce((total, value) => total + value, 0)

export const designSystemMetricsViewOf = (
  range: TimeRange,
  domainId: string,
  eventId: string,
): DesignSystemMetricsView => {
  const window = DESIGN_SYSTEM_METRICS_WINDOWS[range]
  const shown = DESIGN_SYSTEM_METRICS_DOMAINS.filter(
    (domain) => domainId === DESIGN_SYSTEM_METRICS_ALL || domain.id === domainId,
  )
  const events = DESIGN_SYSTEM_METRICS_EVENT_LIST.filter(
    (event) => eventId === DESIGN_SYSTEM_METRICS_ALL || event.id === eventId,
  )
  const countOf = (event: DesignSystemMetricsEvent, index: number): number =>
    sumOf(
      shown.map((domain) => {
        const position = DESIGN_SYSTEM_METRICS_DOMAINS.indexOf(domain)
        return Math.round(sentBy(window, domain, position, index) * domain.rates[event])
      }),
    )
  const sentAt = (index: number): number =>
    sumOf(
      shown.map((domain) =>
        sentBy(window, domain, DESIGN_SYSTEM_METRICS_DOMAINS.indexOf(domain), index),
      ),
    )
  const totalOf = (event: DesignSystemMetricsEvent): number =>
    sumOf(window.sent.map((_, index) => countOf(event, index)))
  const rateSeries = (event: DesignSystemMetricsEvent): TimePoint[] =>
    window.sent.map((_, index) => {
      const moment = momentOf(window, index)
      const sent = sentAt(index)
      return {
        day: moment.toISOString(),
        count: sent > 0 ? Math.round((countOf(event, index) / sent) * 10000) / 100 : 0,
        tick: tickOf(window, moment),
        tooltipLabel: labelOf(window, moment),
      }
    })

  return {
    hint: window.hint,
    rows: window.sent.map((_, index) => {
      const moment = momentOf(window, index)
      return events.reduce<StackRow>(
        (row, event) => {
          row[event.id] = countOf(event.id, index)
          return row
        },
        { tick: tickOf(window, moment), tooltipLabel: labelOf(window, moment) },
      )
    }),
    series: events.map((event, slot) => ({
      id: event.id,
      label: event.label(),
      total: totalOf(event.id),
      slot,
      color: event.color,
    })),
    totals: {
      sent: sumOf(window.sent.map((_, index) => sentAt(index))),
      events: {
        delivered: totalOf(DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED),
        opened: totalOf(DESIGN_SYSTEM_METRICS_EVENTS.OPENED),
        clicked: totalOf(DESIGN_SYSTEM_METRICS_EVENTS.CLICKED),
        bounced: totalOf(DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED),
        complained: totalOf(DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED),
      },
    },
    domains: DESIGN_SYSTEM_METRICS_DOMAINS.map((domain, position) => ({
      id: domain.id,
      name: domain.name,
      sent: sumOf(window.sent.map((_, index) => sentBy(window, domain, position, index))),
      rates: domain.rates,
    })),
    bounceRate: rateSeries(DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED),
    complaintRate: rateSeries(DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED),
  }
}
