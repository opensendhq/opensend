import {
  DASHBOARD_CENTS_PER_DOLLAR,
  DASHBOARD_DAY_KEY_LENGTH,
  DASHBOARD_LIMIT_LABELS,
  DASHBOARD_PERCENT,
  DASHBOARD_PLAN_SUMMARY_IDS,
  DASHBOARD_RESET_LOCALE,
  DASHBOARD_STORAGE_LIMIT_ID,
  DASHBOARD_UNLIMITED_WORD,
} from '@/constants/dashboard-live'
import { dashboardSettingsMoney } from '@/constants/dashboard-money'
import {
  DASHBOARD_SETTINGS_INTERVAL_WORDS,
  DASHBOARD_SETTINGS_INVOICE_STATUSES,
  DASHBOARD_SETTINGS_STOPS_LINE,
  DASHBOARD_SETTINGS_USAGE_DAY_LABEL,
  DASHBOARD_SETTINGS_USAGE_GROUPS,
  DASHBOARD_SETTINGS_USAGE_MARKETING_ID,
  DASHBOARD_SETTINGS_USAGE_SENT_IDS,
  DASHBOARD_SETTINGS_USAGE_TICK,
  dashboardSettingsCount,
} from '@/constants/dashboard-settings'
import { dashboardDay, dashboardLimitValue, dashboardLongDay } from '@/lib/dashboard-format'
import { designSystemPercent } from '@/lib/design-system-metrics'
import type { DashboardPeriod, DashboardUsageView } from '@/types/interfaces/dashboard-live'
import type {
  DashboardSettingsInvoice,
  DashboardSettingsUsageMeter,
  DashboardSettingsUsageMeterSpec,
} from '@/types/interfaces/dashboard-settings'
import type {
  DashboardApiInvoice,
  DashboardApiMetrics,
  DashboardApiPlan,
  DashboardApiWorkspace,
} from '@/types/types/dashboard-api'
import {
  DASHBOARD_SELF_HOSTED_PLAN_ID,
  DASHBOARD_SENDING_LIMITS,
  dashboardPlanAbove,
  dashboardPlanMonthsFree,
  dashboardPlanPriceCents,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardLimitId } from '@repo/api/types/types/dashboard'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { DAY_MS } from '@repo/ui/constants/lib'
import { USAGE_WARN_SHARE } from '@repo/ui/constants/shell'

const dayKey = (at: number): string => new Date(at).toISOString().slice(0, DASHBOARD_DAY_KEY_LENGTH)

const dayAt = (day: string): number => Date.parse(`${day}T00:00:00.000Z`)

const shortDay = (day: string): string =>
  new Date(dayAt(day)).toLocaleDateString(DASHBOARD_RESET_LOCALE, DASHBOARD_SETTINGS_USAGE_TICK)

const namedDay = (day: string): string =>
  new Date(dayAt(day)).toLocaleDateString(DASHBOARD_RESET_LOCALE, DASHBOARD_SETTINGS_USAGE_DAY_LABEL)

export const dashboardPeriodOf = (renewsAt: string, now: number): DashboardPeriod => {
  const end = new Date(renewsAt)
  const start = Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 1, end.getUTCDate())
  const last = end.getTime() - DAY_MS
  const days = Math.max(1, Math.round((end.getTime() - start) / DAY_MS))
  const sameMonth = new Date(start).getUTCMonth() === new Date(last).getUTCMonth()
  return {
    start: dayKey(start),
    last: dayKey(last),
    label: m['dashboard.usage.to']({
      value: sameMonth ? new Date(start).getUTCDate() : namedDay(dayKey(start)),
      longDay: dashboardLongDay(new Date(last).toISOString()),
    }),
    renewal: dashboardLongDay(renewsAt),
    days,
    day: Math.min(days, Math.max(1, Math.floor((now - start) / DAY_MS) + 1)),
  }
}

export const dashboardStopsLine = (workspace: DashboardApiWorkspace): string | null =>
  workspace.plan.stopsAtLimit ? DASHBOARD_SETTINGS_STOPS_LINE() : null

export const dashboardPaidLine = ({ plan }: DashboardApiWorkspace): string | null => {
  if (plan.endsAt) return m['dashboard.usage.cancelled']({ longDay: dashboardLongDay(plan.endsAt) })
  return plan.interval && plan.paidUntil
    ? m['dashboard.usage.paidByTheUntil']({
        settingsIntervalWords: DASHBOARD_SETTINGS_INTERVAL_WORDS[plan.interval]?.(),
        longDay: dashboardLongDay(plan.paidUntil),
      })
    : null
}

export const dashboardAheadLine = ({ plan }: DashboardApiWorkspace): string | null => {
  if (plan.onHold) return m['dashboard.usage.onHold']({ name: plan.onHold.name })
  return plan.next
    ? m['dashboard.usage.movesTo']({
        name: plan.next.name,
        settingsIntervalWords: DASHBOARD_SETTINGS_INTERVAL_WORDS[plan.next.interval]?.(),
        longDay: dashboardLongDay(plan.next.startsAt),
      })
    : null
}

export const planSoldBy = (plan: DashboardApiPlan, interval: DashboardBillingInterval): boolean =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR ? plan.soldYearly : plan.sold

export const planPriceOf = (plan: DashboardApiPlan, interval: DashboardBillingInterval): string => {
  const price = dashboardSettingsMoney(
    dashboardPlanPriceCents(plan, interval) / DASHBOARD_CENTS_PER_DOLLAR,
  )
  const free = dashboardPlanMonthsFree(plan)
  if (interval !== DASHBOARD_BILLING_INTERVALS.YEAR) return m['dashboard.usage.aMonth']({ price })
  return free > 0 && Number.isInteger(free)
    ? m['dashboard.usage.aYearMonthsFree']({ price, free })
    : m['dashboard.usage.aYear']({ price })
}

const shareOf = (meter: DashboardSettingsUsageMeter): number =>
  meter.limit ? meter.used / meter.limit : 0

const stoppedLimitOf = (
  meter: DashboardSettingsUsageMeter,
  workspace: DashboardApiWorkspace,
): DashboardLimitId | null => {
  if (!workspace.plan.stopsAtLimit || shareOf(meter) < 1) return null
  return DASHBOARD_SENDING_LIMITS.find((id) => id === meter.id) ?? null
}

const soonerOf = (workspace: DashboardApiWorkspace, limitId: DashboardLimitId): string => {
  if (workspace.plan.id === DASHBOARD_SELF_HOSTED_PLAN_ID) return m['dashboard.usage.whenTheOwnerOf']()
  const above = dashboardPlanAbove(workspace.plan.id, limitId)
  return above
    ? m['dashboard.usage.onThePlan']({ name: above.name })
    : m['dashboard.usage.onAnEnterprisePlan']()
}

export const dashboardBroadcastWaitLine = (workspace: DashboardApiWorkspace): string =>
  m['dashboard.usage.broadcastWaits']({
    renewal: dashboardLongDay(workspace.plan.renewsAt),
    sooner: soonerOf(workspace, DASHBOARD_LIMIT_IDS.MARKETING),
  })

const noticeOf = (
  meters: DashboardSettingsUsageMeter[],
  period: DashboardPeriod,
  workspace: DashboardApiWorkspace,
): string | null => {
  const [closest] = meters
    .filter((meter) => meter.resets && shareOf(meter) >= USAGE_WARN_SHARE)
    .sort(
      (a, b) =>
        Number(stoppedLimitOf(b, workspace) !== null) -
          Number(stoppedLimitOf(a, workspace) !== null) || shareOf(b) - shareOf(a),
    )
  if (!closest?.limit) return null
  if (closest.used >= closest.limit) {
    const stopped = stoppedLimitOf(closest, workspace)
    return stopped
      ? m['dashboard.usage.youHaveUsedAll']({
          plural: closest.plural,
          renewal: period.renewal,
          sooner: soonerOf(workspace, stopped),
        })
      : m['dashboard.usage.youHaveUsedAll2']({ plural: closest.plural, renewal: period.renewal })
  }
  const share = Math.round(shareOf(closest) * DASHBOARD_PERCENT)
  const lead = m['dashboard.usage.youHaveUsedOf']({ share, plural: closest.plural })
  const endsOn = Math.ceil(closest.limit / (closest.used / period.day))
  if (endsOn > period.days) return lead
  const early = period.days + 1 - endsOn
  const when = namedDay(dayKey(dayAt(period.start) + (endsOn - 1) * DAY_MS))
  return (early === 1 ? m['dashboard.usage.atThisPaceThey']({ lead, when, early }) : m['dashboard.usage.atThisPaceThey2']({ lead, when, early }))
}

export const dashboardUsageViewOf = (
  workspace: DashboardApiWorkspace,
  metrics: DashboardApiMetrics | undefined,
  period: DashboardPeriod,
): DashboardUsageView => {
  const limits = new Map(workspace.limits.map((limit) => [limit.id, limit]))
  const counted = new Map(workspace.usage.map((entry) => [entry.id, entry.used]))
  const groups = DASHBOARD_SETTINGS_USAGE_GROUPS()
    .map((group) => ({
      ...group,
      meters: group.meters.flatMap((spec): DashboardSettingsUsageMeter[] => {
        const limit = limits.get(spec.id)
        const used = limit?.used ?? counted.get(spec.id)
        if (used === undefined) return []
        return [
          {
            ...spec,
            used,
            limit: limit?.limit ?? null,
            format:
              spec.id === DASHBOARD_STORAGE_LIMIT_ID
                ? (value: number) => dashboardLimitValue(spec.id, value)
                : undefined,
          },
        ]
      }),
    }))
    .filter((group) => group.meters.length > 0)
  const usedOf = (id: string): number => counted.get(id) ?? limits.get(id)?.used ?? 0
  const sent = DASHBOARD_SETTINGS_USAGE_SENT_IDS.reduce((sum, id) => sum + usedOf(id), 0)
  const days = metrics?.days ?? []
  const [busiest] = [...days].sort((a, b) => b.sent - a.sent)
  const total = metrics?.totals.sent ?? 0
  return {
    figures: [
      {
        id: 'sent',
        label: m['dashboard.usage.sentThisPeriod'](),
        value: dashboardSettingsCount(sent),
        detail: m['dashboard.usage.ofThemWereMarketing']({
          settingsCount: dashboardSettingsCount(usedOf(DASHBOARD_SETTINGS_USAGE_MARKETING_ID)),
        }),
      },
      {
        id: 'average',
        label: m['dashboard.usage.dailyAverage'](),
        value: dashboardSettingsCount(Math.round(sent / period.day)),
        detail:
          period.day === 1
            ? m['dashboard.usage.overTheFirstDay']()
            : m['dashboard.usage.overTheFirstDays']({ day: period.day }),
      },
      {
        id: 'busiest',
        label: m['dashboard.usage.busiestDay'](),
        value: dashboardSettingsCount(busiest?.sent ?? 0),
        detail:
          busiest && busiest.sent > 0
            ? namedDay(busiest.day)
            : m['dashboard.usage.nothingWasSentYet'](),
      },
      {
        id: 'left',
        label: m['dashboard.usage.daysLeft'](),
        value: String(period.days - period.day),
        detail: m['dashboard.usage.resetsOn']({ renewal: period.renewal }),
      },
    ],
    notice: noticeOf(
      groups.flatMap((group) => group.meters),
      period,
      workspace,
    ),
    groups,
    columns: days.map((day) => ({
      id: day.day,
      tick: shortDay(day.day),
      value: day.sent,
      tooltipLabel: namedDay(day.day),
    })),
    sent: total,
    senders: (metrics?.domains ?? []).map((domain) => ({
      id: domain.domain,
      domain: domain.domain,
      sent: domain.sent,
      share: total > 0 ? (domain.sent / total) * DASHBOARD_PERCENT : 0,
      delivered: designSystemPercent(domain.sent > 0 ? domain.delivered / domain.sent : 0),
      bounced: designSystemPercent(domain.sent > 0 ? domain.bounced / domain.sent : 0),
    })),
  }
}

const planFeatureOf = (
  spec: DashboardSettingsUsageMeterSpec,
  limit: number | undefined,
): string => {
  if (limit === undefined) return m['dashboard.usage.unlimitedOf']({ plural: spec.plural })
  if (spec.id === DASHBOARD_STORAGE_LIMIT_ID) {
    return m['dashboard.usage.of']({
      limitValue: dashboardLimitValue(spec.id, limit),
      plural: spec.plural,
    })
  }
  return `${dashboardSettingsCount(limit)} ${limit === 1 ? (spec.singular ?? spec.plural) : spec.plural}`
}

export const dashboardPlanFeaturesOf = (workspace: DashboardApiWorkspace): string[] => {
  const limits = new Map(workspace.limits.map((limit) => [limit.id, limit.limit]))
  return DASHBOARD_SETTINGS_USAGE_GROUPS()
    .flatMap((group) => group.meters)
    .map((spec) => planFeatureOf(spec, limits.get(spec.id)))
}

export const invoiceRowOf = (invoice: DashboardApiInvoice): DashboardSettingsInvoice => ({
  id: invoice.id,
  number: invoice.number || invoice.id,
  date: dashboardDay(invoice.createdAt),
  description: invoice.product,
  amount: invoice.amountCents / DASHBOARD_CENTS_PER_DOLLAR,
  status: invoice.paid
    ? DASHBOARD_SETTINGS_INVOICE_STATUSES.PAID
    : DASHBOARD_SETTINGS_INVOICE_STATUSES.DUE,
})

export const planSummaryOf = (plan: DashboardApiPlan): string =>
  DASHBOARD_PLAN_SUMMARY_IDS.map((id) => {
    const limit = plan.limits[id]
    const label = DASHBOARD_LIMIT_LABELS[id]?.()?.toLowerCase() ?? id
    return `${limit === undefined ? DASHBOARD_UNLIMITED_WORD() : dashboardLimitValue(id, limit)} ${label}`
  }).join(', ')
