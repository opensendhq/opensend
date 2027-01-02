import {
  DASHBOARD_CENTS_PER_DOLLAR,
  DASHBOARD_DAY_KEY_LENGTH,
  DASHBOARD_PERCENT,
  DASHBOARD_RESET_LOCALE,
  DASHBOARD_STORAGE_LIMIT_ID,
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
} from '@/constants/dashboard-settings'
import { dashboardDay, dashboardLimitValue, dashboardLongDay } from '@/lib/dashboard-format'
import {
  dashboardCeilingOf,
  dashboardCeilingRate,
  dashboardCeilingReached,
} from '@/lib/dashboard-ceiling'
import { limitGoesOn } from '@/lib/dashboard-limit-item'
import { dashboardCentsText, dashboardRateText } from '@/lib/dashboard-prices'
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
  DashboardApiWorkspace,
} from '@/types/types/dashboard-api'
import {
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  DASHBOARD_SELF_HOSTED_PLAN_ID,
  DASHBOARD_SENDING_LIMITS,
  dashboardExtraCents,
  dashboardPlanAbove,
  dashboardPlanMonthlyCents,
  dashboardPlanOffer,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardPlanOffer } from '@repo/api/types/interfaces/dashboard'
import type { DashboardLimitId } from '@repo/api/types/types/dashboard'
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

const cappedLineOf = (workspace: DashboardApiWorkspace, lead: string): string => {
  const ceiling = dashboardCeilingOf(workspace)
  if (ceiling === null) return lead
  const shown = { lead, ceiling: dashboardSettingsCount(ceiling) }
  return dashboardCeilingReached(workspace)
    ? m['dashboard.usage.ceilingStops'](shown)
    : m['dashboard.usage.ceilingIs'](shown)
}

const extraLineOf = (workspace: DashboardApiWorkspace): string | null => {
  const { plan, extra } = workspace
  const rate = plan.extraEmailCents ?? (plan.owes ? null : dashboardCeilingRate(workspace))
  if (rate === null || extra.emails <= 0) return null
  const lead = m['dashboard.usage.extraSoFar']({
    count: dashboardSettingsCount(extra.emails),
    amount: dashboardCentsText(extra.cents),
    rate: dashboardRateText(rate),
  })
  return cappedLineOf(workspace, lead)
}

export const dashboardPastLine = (workspace: DashboardApiWorkspace): string | null => {
  const { owes, interval, stopsAtLimit, extraEmailCents } = workspace.plan
  if (owes && interval) return null
  const sent = extraLineOf(workspace)
  if (sent) return sent
  if (extraEmailCents === null) {
    if (dashboardCeilingOf(workspace) === 0) return m['dashboard.usage.stopsNoExtras']()
    return stopsAtLimit ? DASHBOARD_SETTINGS_STOPS_LINE() : null
  }
  return cappedLineOf(
    workspace,
    m['dashboard.usage.goesOnPast']({ rate: dashboardRateText(extraEmailCents) }),
  )
}

export const dashboardPaidLine = ({ plan }: DashboardApiWorkspace): string | null => {
  if (plan.endsAt) return m['dashboard.usage.cancelled']({ longDay: dashboardLongDay(plan.endsAt) })
  return plan.interval && plan.paidUntil
    ? m['dashboard.usage.paidByTheUntil']({
        settingsIntervalWords: DASHBOARD_SETTINGS_INTERVAL_WORDS[plan.interval]?.(),
        longDay: dashboardLongDay(plan.paidUntil),
      })
    : null
}

export const dashboardAheadLine = ({ plan }: DashboardApiWorkspace): string | null =>
  plan.next && !plan.onHold
    ? m['dashboard.usage.movesTo']({
        name: plan.next.name,
        settingsIntervalWords: DASHBOARD_SETTINGS_INTERVAL_WORDS[plan.next.interval]?.(),
        longDay: dashboardLongDay(plan.next.startsAt),
      })
    : null

export const dashboardUnpaidLine = ({ plan }: DashboardApiWorkspace): string | null => {
  const { onHold, owes, interval, name } = plan
  if (onHold) return m['dashboard.usage.onHold']({ name: onHold.name })
  if (!owes) return null
  return interval
    ? m['dashboard.settingsBilling.extraUnpaid']({ name })
    : m['dashboard.settingsBilling.extraUnpaidAfter']()
}

const shareOf = (meter: DashboardSettingsUsageMeter): number =>
  meter.limit ? meter.used / meter.limit : 0

const stoppedLimitOf = (
  meter: DashboardSettingsUsageMeter,
  workspace: DashboardApiWorkspace,
): DashboardLimitId | null => {
  const stops = workspace.plan.stopsAtLimit || dashboardCeilingReached(workspace)
  if (!stops || shareOf(meter) < 1) return null
  return DASHBOARD_SENDING_LIMITS.find((id) => id === meter.id) ?? null
}

const soonerOf = (workspace: DashboardApiWorkspace, limitId: DashboardLimitId): string => {
  const { id, onHold, owes, interval } = workspace.plan
  if (id === DASHBOARD_SELF_HOSTED_PLAN_ID) return m['dashboard.usage.whenTheOwnerOf']()
  if (onHold || (owes && interval !== null)) return m['dashboard.usage.onceTheInvoice']()
  if (dashboardCeilingOf(workspace) !== null) return m['dashboard.usage.onceTheCeiling']()
  const above = dashboardPlanAbove(id, limitId)
  if (!above) return m['dashboard.usage.onAnEnterprisePlan']()
  const { name } = above
  return owes
    ? m['dashboard.usage.onThePlanAfterThe']({ name })
    : m['dashboard.usage.onThePlan']({ name })
}

export const dashboardBroadcastWaitLine = (workspace: DashboardApiWorkspace): string =>
  m['dashboard.usage.broadcastWaits']({
    renewal: dashboardLongDay(workspace.plan.renewsAt),
    sooner: soonerOf(workspace, DASHBOARD_LIMIT_IDS.MARKETING),
  })

const extraCentsOn = (offer: DashboardPlanOffer, { usage }: DashboardApiWorkspace): number =>
  usage.reduce((sum, { id, used }) => {
    const kind = DASHBOARD_SENDING_LIMITS.find((limitId) => limitId === id)
    const limit = kind ? offer.limits[kind] : undefined
    return limit === undefined
      ? sum
      : sum + dashboardExtraCents(offer.extraEmailCents, Math.max(0, used - limit))
  }, 0)

const cheaperPlanOf = (workspace: DashboardApiWorkspace): DashboardPlanOffer | null => {
  const { plan, extra } = workspace
  const now = dashboardPlanOffer(plan.id)
  if (!now) return null
  const interval = plan.interval ?? DASHBOARD_BILLING_INTERVALS.MONTH
  const costOn = (offer: DashboardPlanOffer): number =>
    dashboardPlanMonthlyCents(offer, interval) + extraCentsOn(offer, workspace)
  const [cheapest] = DASHBOARD_PLAN_ORDER.slice(DASHBOARD_PLAN_ORDER.indexOf(now.id) + 1)
    .map((id) => DASHBOARD_PLANS[id])
    .toSorted((first, second) => costOn(first) - costOn(second))
  const costs = dashboardPlanMonthlyCents(now, interval) + extra.cents
  return cheapest && costOn(cheapest) < costs ? cheapest : null
}

const extraNoticeOf = (workspace: DashboardApiWorkspace): string | null => {
  const lead = extraLineOf(workspace)
  const cheaper = lead ? cheaperPlanOf(workspace) : null
  return lead && cheaper ? m['dashboard.usage.cheaperOn']({ lead, name: cheaper.name }) : lead
}

const chargedRateOf = (
  { goesOn }: DashboardSettingsUsageMeter,
  { plan }: DashboardApiWorkspace,
): string | null =>
  goesOn && plan.extraEmailCents !== null ? dashboardRateText(plan.extraEmailCents) : null

const usedUpNoticeOf = (
  meter: DashboardSettingsUsageMeter,
  { renewal }: DashboardPeriod,
  workspace: DashboardApiWorkspace,
): string => {
  const { plural } = meter
  const stopped = stoppedLimitOf(meter, workspace)
  if (stopped) {
    return m['dashboard.usage.youHaveUsedAll']({
      plural,
      renewal,
      sooner: soonerOf(workspace, stopped),
    })
  }
  const rate = chargedRateOf(meter, workspace)
  return rate
    ? m['dashboard.usage.allUsedGoesOn']({ plural, rate, renewal })
    : m['dashboard.usage.youHaveUsedAll2']({ plural, renewal })
}

const paceNoticeOf = (
  lead: string,
  limit: number,
  used: number,
  period: DashboardPeriod,
): string => {
  const endsOn = Math.ceil(limit / (used / period.day))
  if (endsOn > period.days) return lead
  const early = period.days + 1 - endsOn
  const when = namedDay(dayKey(dayAt(period.start) + (endsOn - 1) * DAY_MS))
  return early === 1
    ? m['dashboard.usage.atThisPaceThey']({ lead, when, early })
    : m['dashboard.usage.atThisPaceThey2']({ lead, when, early })
}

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
  const stopped = closest ? stoppedLimitOf(closest, workspace) : null
  const extra = stopped ? null : extraNoticeOf(workspace)
  if (extra) return extra
  if (!closest?.limit) return null
  if (closest.used >= closest.limit) return usedUpNoticeOf(closest, period, workspace)
  const share = Math.round(shareOf(closest) * DASHBOARD_PERCENT)
  const lead = m['dashboard.usage.youHaveUsedOf']({ share, plural: closest.plural })
  const paced = paceNoticeOf(lead, closest.limit, closest.used, period)
  const rate = chargedRateOf(closest, workspace)
  return rate ? m['dashboard.usage.goesOnAfter']({ lead: paced, rate }) : paced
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
            goesOn: limitGoesOn(spec.id, workspace),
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
        detail: metrics
          ? busiest && busiest.sent > 0
            ? namedDay(busiest.day)
            : m['dashboard.usage.nothingWasSentYet']()
          : undefined,
        loading: !metrics,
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
