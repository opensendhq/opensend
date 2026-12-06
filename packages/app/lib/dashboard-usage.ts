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
  dashboardSettingsMoney,
} from '@/constants/dashboard-settings'
import { dashboardDay, dashboardLimitValue, dashboardLongDay } from '@/lib/dashboard-format'
import { designSystemPercent } from '@/lib/design-system-metrics'
import type { DashboardPeriod, DashboardUsageView } from '@/types/interfaces/dashboard-live'
import type {
  DashboardSettingsInvoice,
  DashboardSettingsUsageMeter,
} from '@/types/interfaces/dashboard-settings'
import type {
  DashboardApiInvoice,
  DashboardApiMetrics,
  DashboardApiPlan,
  DashboardApiWorkspace,
} from '@/types/types/dashboard-api'
import {
  DASHBOARD_EXTRA_EMAILS_UNIT,
  DASHBOARD_SELF_HOSTED_PLAN_ID,
  dashboardPlanMonthsFree,
  dashboardPlanPriceCents,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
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
    label: `${sameMonth ? new Date(start).getUTCDate() : namedDay(dayKey(start))} to ${dashboardLongDay(new Date(last).toISOString())}`,
    renewal: dashboardLongDay(renewsAt),
    days,
    day: Math.min(days, Math.max(1, Math.floor((now - start) / DAY_MS) + 1)),
  }
}

export const dashboardExtraRate = (cents: number): string =>
  `${dashboardSettingsMoney(cents / DASHBOARD_CENTS_PER_DOLLAR)} per ${dashboardSettingsCount(DASHBOARD_EXTRA_EMAILS_UNIT)} emails past a limit`

export const dashboardExtraLine = (workspace: DashboardApiWorkspace): string | null => {
  const rate = workspace.plan.extraEmailCents
  if (rate === null) return workspace.plan.stopsAtLimit ? DASHBOARD_SETTINGS_STOPS_LINE : null
  if (workspace.extra.emails === 0) return `Sending goes on past a limit, at ${dashboardExtraRate(rate)}.`
  return `${dashboardSettingsCount(workspace.extra.emails)} emails past the plan this month: ${dashboardSettingsMoney(workspace.extra.cents / DASHBOARD_CENTS_PER_DOLLAR)} so far, at ${dashboardExtraRate(rate)}.`
}

export const dashboardPaidLine = (workspace: DashboardApiWorkspace): string | null =>
  workspace.plan.interval && workspace.plan.paidUntil
    ? `Paid by the ${DASHBOARD_SETTINGS_INTERVAL_WORDS[workspace.plan.interval]} until ${dashboardLongDay(workspace.plan.paidUntil)}.`
    : null

export const planSoldBy = (plan: DashboardApiPlan, interval: DashboardBillingInterval): boolean =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR ? plan.soldYearly : plan.sold

export const planPriceOf = (plan: DashboardApiPlan, interval: DashboardBillingInterval): string => {
  const price = dashboardSettingsMoney(
    dashboardPlanPriceCents(plan, interval) / DASHBOARD_CENTS_PER_DOLLAR,
  )
  const free = dashboardPlanMonthsFree(plan)
  if (interval !== DASHBOARD_BILLING_INTERVALS.YEAR) return `${price} a month`
  return free > 0 && Number.isInteger(free)
    ? `${price} a year, ${free} months free`
    : `${price} a year`
}

const noticeOf = (
  meters: DashboardSettingsUsageMeter[],
  period: DashboardPeriod,
  workspace: DashboardApiWorkspace,
): string | null => {
  const [closest] = meters
    .filter((meter) => meter.resets && meter.limit > 0 && meter.used / meter.limit >= USAGE_WARN_SHARE)
    .sort((a, b) => b.used / b.limit - a.used / a.limit)
  if (workspace.extra.emails > 0) return dashboardExtraLine(workspace)
  if (!closest) return null
  if (closest.used >= closest.limit) {
    const sooner =
      workspace.plan.id === DASHBOARD_SELF_HOSTED_PLAN_ID
        ? 'when the owner of this server raises the limit'
        : 'on a larger plan'
    return workspace.plan.stopsAtLimit
      ? `You have used all the ${closest.plural} in this plan, so sending them is stopped. They come back on ${period.renewal}, or sooner ${sooner}.`
      : `You have used all the ${closest.plural} in this plan. They come back on ${period.renewal}.`
  }
  const share = Math.round((closest.used / closest.limit) * DASHBOARD_PERCENT)
  const lead = `You have used ${share}% of the ${closest.plural} in this plan.`
  const endsOn = Math.ceil(closest.limit / (closest.used / period.day))
  if (endsOn > period.days) return lead
  const early = period.days + 1 - endsOn
  const when = namedDay(dayKey(dayAt(period.start) + (endsOn - 1) * DAY_MS))
  return `${lead} At this pace they run out on ${when}, ${early} ${early === 1 ? 'day' : 'days'} before the reset.`
}

export const dashboardUsageViewOf = (
  workspace: DashboardApiWorkspace,
  metrics: DashboardApiMetrics | undefined,
  period: DashboardPeriod,
): DashboardUsageView => {
  const limits = new Map(workspace.limits.map((limit) => [limit.id, limit]))
  const groups = DASHBOARD_SETTINGS_USAGE_GROUPS.map((group) => ({
    ...group,
    meters: group.meters.flatMap((spec): DashboardSettingsUsageMeter[] => {
      const limit = limits.get(spec.id)
      if (!limit) return []
      return [
        {
          ...spec,
          used: limit.used,
          limit: limit.limit,
          format:
            spec.id === DASHBOARD_STORAGE_LIMIT_ID
              ? (value: number) => dashboardLimitValue(spec.id, value)
              : undefined,
        },
      ]
    }),
  })).filter((group) => group.meters.length > 0)
  const counted = new Map(workspace.usage.map((entry) => [entry.id, entry.used]))
  const usedOf = (id: string): number => counted.get(id) ?? limits.get(id)?.used ?? 0
  const sent = DASHBOARD_SETTINGS_USAGE_SENT_IDS.reduce((sum, id) => sum + usedOf(id), 0)
  const days = metrics?.days ?? []
  const [busiest] = [...days].sort((a, b) => b.sent - a.sent)
  const total = metrics?.totals.sent ?? 0
  return {
    figures: [
      {
        id: 'sent',
        label: 'Sent this period',
        value: dashboardSettingsCount(sent),
        detail: `${dashboardSettingsCount(usedOf(DASHBOARD_SETTINGS_USAGE_MARKETING_ID))} of them were marketing`,
      },
      {
        id: 'average',
        label: 'Daily average',
        value: dashboardSettingsCount(Math.round(sent / period.day)),
        detail: period.day === 1 ? 'Over the first day' : `Over the first ${period.day} days`,
      },
      {
        id: 'busiest',
        label: 'Busiest day',
        value: dashboardSettingsCount(busiest?.sent ?? 0),
        detail: busiest && busiest.sent > 0 ? namedDay(busiest.day) : 'Nothing was sent yet',
      },
      {
        id: 'left',
        label: 'Days left',
        value: String(period.days - period.day),
        detail: `Resets on ${period.renewal}`,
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

export const dashboardPlanFeaturesOf = (workspace: DashboardApiWorkspace): string[] => {
  const limits = new Map(workspace.limits.map((limit) => [limit.id, limit.limit]))
  return DASHBOARD_SETTINGS_USAGE_GROUPS.flatMap((group) => group.meters).flatMap((spec) => {
    const limit = limits.get(spec.id)
    if (limit === undefined) return []
    return spec.id === DASHBOARD_STORAGE_LIMIT_ID
      ? [`${dashboardLimitValue(spec.id, limit)} of ${spec.plural}`]
      : [`${dashboardSettingsCount(limit)} ${spec.plural}`]
  })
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
  [
    ...DASHBOARD_PLAN_SUMMARY_IDS.flatMap((id) => {
      const limit = plan.limits[id]
      const label = DASHBOARD_LIMIT_LABELS[id]?.toLowerCase() ?? id
      return [
        `${limit === undefined ? DASHBOARD_UNLIMITED_WORD : dashboardLimitValue(id, limit)} ${label}`,
      ]
    }),
    ...(plan.extraEmailCents === null ? [] : [`then ${dashboardExtraRate(plan.extraEmailCents)}`]),
  ].join(', ')
