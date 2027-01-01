import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_METRIC_EVENTS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_DAY_MS,
  DASHBOARD_METRIC_FILLED_DAYS,
  DASHBOARD_NAME_MAX,
  DASHBOARD_RANGE_DAYS_MAX,
  DASHBOARD_RATE_DIGITS,
} from '#api/constants/dashboard'
import type {
  DashboardContext,
  DashboardMetricDayRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardMetricCounts } from '#api/types/types/dashboard'
import { dashboardTime, windowInput } from '#api/lib/dashboard/schemas'
import { dayKeyOf, isoOf, windowOf } from '#api/lib/dashboard/page'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { API_PATHS } from '#api/constants/api-paths'
import { TIME_RANGES } from '#api/constants/ranges'
import { valuesOf } from '#api/constants/sets'
import { z } from 'zod'

export const metricCountsView = z.object({
  sent: z.number().int().nonnegative().describe('How many recipients were sent to, counting every address in `to`, `cc` and `bcc`.'),
  delivered: z.number().int().nonnegative().describe('How many were delivered.'),
  opened: z.number().int().nonnegative().describe('How many were opened. Always zero on a server of your own that sends through a service that counts none, as OpenEmail and Cloudflare Email do.'),
  clicked: z.number().int().nonnegative().describe('How many had a link clicked. Always zero where opens are not counted.'),
  bounced: z.number().int().nonnegative().describe('How many bounced.'),
  complained: z
    .number()
    .int()
    .nonnegative()
    .describe('How many were marked as spam by the recipient.'),
})

export const metricDayView = metricCountsView.extend({
  day: z.string().describe('The day, as `YYYY-MM-DD` in UTC.'),
})

export const metricDomainView = metricCountsView.extend({
  domain: z.string().describe('The sending domain.'),
})

export const metricsView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.METRICS),
  from: dashboardTime
    .nullable()
    .describe('The start of the period, or `null` when it has no start.'),
  to: dashboardTime.describe('The end of the period.'),
  totals: metricCountsView.describe('The counts for the whole period.'),
  rates: z
    .object({
      delivered: z.number().describe('Delivered, as a fraction of what was sent.'),
      opened: z.number().describe('Opened, as a fraction of what was delivered.'),
      clicked: z.number().describe('Clicked, as a fraction of what was delivered.'),
      bounced: z.number().describe('Bounced, as a fraction of what was sent.'),
      complained: z.number().describe('Complaints, as a fraction of what was sent.'),
    })
    .describe('The same counts as fractions, from 0 to 1.'),
  days: z
    .array(metricDayView)
    .describe(
      'One entry for each day of the period, oldest first, with zeros for a day on which nothing was counted. A period longer than 366 days, `all` included, starts at the first day something was counted.',
    ),
  domains: z.array(metricDomainView).describe('One entry for each sending domain, every one of them even when `domain` is given.'),
})

export const metricsInput = windowInput.extend({
  range: z
    .nativeEnum({ ...TIME_RANGES })
    .default(TIME_RANGES.MONTH)
    .describe(
      `The period to count: \`today\`, \`week\`, \`month\`, \`year\`, \`all\` or \`custom\`, which holds ${DASHBOARD_RANGE_DAYS_MAX.toLocaleString('en-US')} days at most. Without it you get the last month.`,
    ),
  domain: z
    .string()
    .trim()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('Only mail sent from this domain.'),
})

const noCounts = (): DashboardMetricCounts => ({
  sent: 0,
  delivered: 0,
  opened: 0,
  clicked: 0,
  bounced: 0,
  complained: 0,
})

const added = (into: DashboardMetricCounts, from: DashboardMetricCounts): DashboardMetricCounts => {
  for (const event of valuesOf(DASHBOARD_METRIC_EVENTS)) into[event] += from[event]
  return into
}

const share = (part: number, whole: number): number =>
  whole === 0 ? 0 : Number((part / whole).toFixed(DASHBOARD_RATE_DIGITS))

const dayStartOf = (at: number): number => at - (at % DASHBOARD_DAY_MS)

const daysSpanned = (first: string, last: string): number =>
  Math.round((Date.parse(last) - Date.parse(first)) / DASHBOARD_DAY_MS) + 1

const dayKeysFrom = (first: string | null, last: string): string[] =>
  first === null || first > last
    ? []
    : Array.from({ length: daysSpanned(first, last) }, (_, ahead) =>
        dayKeyOf(Date.parse(first) + ahead * DASHBOARD_DAY_MS),
      )

export const countMetric = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  domain: string,
  counts: Partial<DashboardMetricCounts>,
) => {
  const day = dayKeyOf(now)
  const id = `${day}:${domain}`
  const start = dayStartOf(now)
  const blank: DashboardMetricDayRow = {
    id,
    workspaceId,
    createdAt: start,
    updatedAt: now,
    day,
    domain,
    ...noCounts(),
  }
  await store.adjust(
    DASHBOARD_COLLECTIONS.METRIC_DAYS,
    workspaceId,
    id,
    { at: now, add: counts },
    blank,
  )
}

export const addMetric = (
  context: DashboardContext,
  domain: string,
  counts: Partial<DashboardMetricCounts>,
) => countMetric(context.store, context.ports.now(), context.actor.workspaceId, domain, counts)

export const getMetrics = async (
  context: DashboardContext,
  input: z.output<typeof metricsInput>,
): Promise<z.input<typeof metricsView>> => {
  const now = new Date(context.ports.now())
  const window = windowOf(input, now)
  const until = dayKeyOf(window && !window.endsNow ? window.to.getTime() - 1 : now.getTime())
  const today = input.range === TIME_RANGES.TODAY
  const since = today ? until : window ? dayKeyOf(window.from.getTime()) : ''
  const from = today ? dayStartOf(now.getTime()) : (window?.from.getTime() ?? null)
  const rows = await context.store.rows(DASHBOARD_COLLECTIONS.METRIC_DAYS, {
    workspaceId: context.actor.workspaceId,
    ...(since === '' ? {} : { since: Date.parse(since) }),
    until: Date.parse(until),
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const picked = input.domain ? rows.filter((row) => row.domain === input.domain) : rows
  const days = new Map<string, DashboardMetricCounts>()
  for (const row of picked) days.set(row.day, added(days.get(row.day) ?? noCounts(), row))
  const domains = new Map<string, DashboardMetricCounts>()
  for (const row of rows) domains.set(row.domain, added(domains.get(row.domain) ?? noCounts(), row))
  const totals = [...days.values()].reduce(added, noCounts())
  const counted = [...days.keys()].reduce<string | null>(
    (first, day) => (first === null || day < first ? day : first),
    null,
  )
  const whole = since !== '' && daysSpanned(since, until) <= DASHBOARD_METRIC_FILLED_DAYS
  return {
    object: DASHBOARD_OBJECTS.METRICS,
    from: from === null ? null : isoOf(from),
    to: isoOf(window ? window.to.getTime() : now.getTime()),
    totals,
    rates: {
      delivered: share(totals.delivered, totals.sent),
      opened: share(totals.opened, totals.delivered),
      clicked: share(totals.clicked, totals.delivered),
      bounced: share(totals.bounced, totals.sent),
      complained: share(totals.complained, totals.sent),
    },
    days: dayKeysFrom(whole ? since : counted, until).map((day) => ({
      day,
      ...(days.get(day) ?? noCounts()),
    })),
    domains: [...domains.entries()]
      .sort(([, a], [, b]) => b.sent - a.sent)
      .map(([domain, counts]) => ({ domain, ...counts })),
  }
}

export const metricsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.METRICS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve metrics',
  description:
    'Volume, delivery and engagement for a period: totals, rates, one row a day and one row a domain. Test emails are not counted.',
  ask: 'How did deliverability look this week?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.METRICS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_METRICS },
  input: metricsInput,
  output: metricsView,
  sample: { range: TIME_RANGES.WEEK },
  run: getMetrics,
})
