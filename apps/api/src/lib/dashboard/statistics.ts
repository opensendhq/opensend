import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import {
  DASHBOARD_EMAIL_RESERVED_TAGS,
  DASHBOARD_EMAIL_TAG_RESERVED,
} from '#api/constants/dashboard-emails'
import {
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_SUPPRESSION_REASONS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_STATISTICS_ADDRESS_MAX,
  DASHBOARD_STATISTICS_DAYS_MAX,
  DASHBOARD_STATISTICS_HOUR_DAYS_MAX,
  DASHBOARD_STATISTICS_KINDS,
  DASHBOARD_STATISTICS_NO_TOTALS,
  DASHBOARD_STATISTICS_PERIOD_MESSAGE,
  DASHBOARD_STATISTICS_POINTS_MAX,
  DASHBOARD_STATISTICS_POINTS_MESSAGE,
  DASHBOARD_STATISTICS_TAG,
  DASHBOARD_STATISTICS_TAG_MAX,
  DASHBOARD_STATISTICS_TAG_MESSAGE,
  DASHBOARD_STATISTICS_TAG_LIST_MAX,
  DASHBOARD_STATISTICS_TAG_LIST_SEPARATOR,
  DASHBOARD_STATISTICS_TAG_SEPARATOR,
  DASHBOARD_STATISTICS_TAGS_MAX,
  DASHBOARD_STATISTICS_TIMEZONE_MAX,
  DASHBOARD_STATISTICS_TIMEZONE_MESSAGE,
} from '#api/constants/dashboard-statistics'
import {
  BUCKET_GRAIN_VALUES,
  RANGE_GRAIN_MS,
  TIME_PRESET_DAYS,
  TIME_RANGES,
} from '#api/constants/ranges'
import { invalidBecause, refused } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf } from '#api/lib/dashboard/page'
import { dashboardTime, windowInput } from '#api/lib/dashboard/schemas'
import {
  bucketStartsOf,
  calendarDayIn,
  dayNumberOf,
  dayShifted,
  isNamedTimezone,
  midnightOf,
  todayIn,
} from '#api/lib/dashboard/statistics-days'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardStatisticsPeriod,
  DashboardStatisticsReading,
} from '#api/types/interfaces/dashboard-statistics'
import type { BucketGrainValue } from '#api/types/types/ranges'
import { z } from 'zod'

const statisticsCount = (description: string) =>
  z.number().int().nonnegative().describe(description)

export const statisticsTotalsView = z.object({
  sent: statisticsCount(
    'How many emails the sending platform accepted in the period. Test emails never reach it, so none of them is here.',
  ),
  recipients: statisticsCount(
    'How many recipients those emails had, counting every address in `to`, `cc` and `bcc`. One the platform held back because it was on the suppression list is counted here and in nothing below.',
  ),
  delivered: statisticsCount('How many recipients the receiving mail server took.'),
  bounced: statisticsCount('How many recipients the receiving mail server refused for good.'),
  complained: statisticsCount('How many recipients marked the email as spam.'),
  failed: statisticsCount('How many recipients the platform could not send to at all.'),
  uncertain: statisticsCount(
    'How many recipients the platform cannot say were reached, because the sending stopped part of the way.',
  ),
  pending: statisticsCount(
    'How many recipients have no answer yet, the ones of scheduled emails included.',
  ),
})

export const statisticsPointView = z.object({
  start: dashboardTime.describe('When this minute, hour or day starts.'),
  sent: statisticsCount('How many emails the platform accepted in it.'),
  delivered: statisticsCount('How many recipients of those emails were delivered to.'),
  bounced: statisticsCount('How many recipients of those emails bounced.'),
  complained: statisticsCount('How many recipients of those emails marked them as spam.'),
  failed: statisticsCount('How many recipients of those emails could not be sent to at all.'),
})

export const statisticsKindView = z.object({
  kind: z
    .nativeEnum({ ...DASHBOARD_STATISTICS_KINDS })
    .describe(
      'The kind of email: `marketing` for broadcasts and the automation emails that count as marketing, `transactional` for the rest.',
    ),
  sent: statisticsCount('How many emails of this kind the platform accepted.'),
})

export const statisticsSenderView = z.object({
  address: z.string().describe('The address the emails were sent from.'),
  sent: statisticsCount('How many emails were sent from it.'),
})

export const statisticsSuppressedView = z.object({
  reason: z
    .nativeEnum({ ...DASHBOARD_SUPPRESSION_REASONS })
    .describe('Why the addresses are on the list: `bounce`, `complaint` or `manual`.'),
  addresses: statisticsCount('How many addresses are on the list for this reason.'),
})

export const statisticsView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.STATISTICS),
  connected: z
    .boolean()
    .describe(
      'Whether the sending platform can be asked about this workspace. It is false while sending is not connected, and on a server of your own whose workspaces share one platform workspace or that sends through OpenEmail, Cloudflare Email or Amazon SES. Then every figure is zero and every list is empty.',
    ),
  from: dashboardTime.describe(
    'The start of the period: midnight of its first day, in UTC or in `timezone`.',
  ),
  to: dashboardTime.describe(
    'The end of the period: midnight after its last day, in UTC or in `timezone`.',
  ),
  grain: z
    .nativeEnum({ ...BUCKET_GRAIN_VALUES })
    .describe('How long each point of `series` is: `minute`, `hour` or `day`.'),
  timezone: z
    .string()
    .nullable()
    .describe(
      'The time zone the days of `series` are cut in, or `null` for UTC. A platform that cannot cut days in a time zone answers in UTC, and this says so.',
    ),
  totals: statisticsTotalsView.describe(
    'What the platform measured over the whole period. Each recipient is counted once, by where it stands now.',
  ),
  series: z
    .array(statisticsPointView)
    .describe(
      'One point for each minute, hour or day of the period, oldest first, the empty ones included. A point counts the emails accepted in it and what has become of their recipients since.',
    ),
  kinds: z.array(statisticsKindView).describe('The emails of each kind, the most first.'),
  senders: z
    .array(statisticsSenderView)
    .describe('The addresses that sent the most emails, the most first.'),
  suppressed: z
    .array(statisticsSuppressedView)
    .describe(
      'The addresses on the suppression list now, by reason, whatever the period. Empty while `sender`, `recipient` or `tag` is given, because the list is not kept by those.',
    ),
})

const statisticsAddress = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .max(DASHBOARD_STATISTICS_ADDRESS_MAX)

const statisticsTagsOf = (value: string): string[] | null => {
  const tags = [
    ...new Set(
      value
        .split(DASHBOARD_STATISTICS_TAG_LIST_SEPARATOR)
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ]
  return tags.length > 0 &&
    tags.length <= DASHBOARD_STATISTICS_TAGS_MAX &&
    tags.every(
      (tag) => tag.length <= DASHBOARD_STATISTICS_TAG_MAX && DASHBOARD_STATISTICS_TAG.test(tag),
    )
    ? tags
    : null
}

const reservedTag = (tag: string): boolean =>
  DASHBOARD_EMAIL_RESERVED_TAGS.includes(tag.split(DASHBOARD_STATISTICS_TAG_SEPARATOR)[0] ?? '')

export const statisticsInput = windowInput.extend({
  range: z
    .nativeEnum({ ...TIME_RANGES })
    .default(TIME_RANGES.MONTH)
    .describe(
      'The period to look at: `today`, `week`, `month`, `year`, `all` or `custom`, in whole days, in UTC or in `timezone`. Without it you get the last month. `all` is the last year, the longest period the platform answers.',
    ),
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_STATISTICS_TIMEZONE_MAX)
    .refine(isNamedTimezone, DASHBOARD_STATISTICS_TIMEZONE_MESSAGE)
    .optional()
    .describe(
      'The time zone the days are cut in, such as `Europe/Berlin`: each day then runs from midnight to midnight there, summer time included. Without it the days are in UTC.',
    ),
  grain: z
    .nativeEnum({ ...BUCKET_GRAIN_VALUES })
    .default(BUCKET_GRAIN_VALUES.DAY)
    .describe(
      `How long each point of the series is: \`minute\`, \`hour\` or \`day\`. Without it you get \`day\`. \`minute\` takes a period of one day, and \`hour\` one of ${DASHBOARD_STATISTICS_HOUR_DAYS_MAX} days at most.`,
    ),
  sender: statisticsAddress.optional().describe('Only the emails sent from this address.'),
  recipient: statisticsAddress
    .optional()
    .describe('Only the emails sent to this address, and of their recipients only this one.'),
  tag: z
    .string()
    .trim()
    .max(DASHBOARD_STATISTICS_TAG_LIST_MAX)
    .refine((value) => statisticsTagsOf(value) !== null, DASHBOARD_STATISTICS_TAG_MESSAGE)
    .refine(
      (value) => !(statisticsTagsOf(value) ?? []).some(reservedTag),
      DASHBOARD_EMAIL_TAG_RESERVED,
    )
    .optional()
    .describe(
      'Only the emails that carry this tag: its name, such as `campaign`, or its name and value, such as `campaign:welcome`. Several tags separated by commas, up to 10, keep the emails that carry every one.',
    ),
})

export const statisticsPeriodOf = (
  input: z.output<typeof statisticsInput>,
  now: number,
): DashboardStatisticsPeriod => {
  const zone = input.timezone ?? null
  if (input.range === TIME_RANGES.CUSTOM) {
    const first = calendarDayIn(input.from)
    const last = calendarDayIn(input.to)
    if (first === null || last === null || dayNumberOf(first) > dayNumberOf(last)) {
      throw refused(DASHBOARD_REFUSALS.RANGE_INVALID)
    }
    return { since: midnightOf(first, zone), until: midnightOf(dayShifted(last, 1), zone) }
  }
  const tomorrow = dayShifted(todayIn(now, zone), 1)
  const days = Math.min(TIME_PRESET_DAYS[input.range], DASHBOARD_STATISTICS_DAYS_MAX)
  return {
    since: midnightOf(dayShifted(tomorrow, -days), zone),
    until: midnightOf(tomorrow, zone),
  }
}

const checkedPeriod = (period: DashboardStatisticsPeriod, grain: BucketGrainValue): void => {
  const span = Math.round((period.until - period.since) / DASHBOARD_DAY_MS) * DASHBOARD_DAY_MS
  if (span > DASHBOARD_STATISTICS_DAYS_MAX * DASHBOARD_DAY_MS) {
    throw invalidBecause(DASHBOARD_STATISTICS_PERIOD_MESSAGE)
  }
  if (span / RANGE_GRAIN_MS[grain] > DASHBOARD_STATISTICS_POINTS_MAX) {
    throw invalidBecause(DASHBOARD_STATISTICS_POINTS_MESSAGE)
  }
}

const seriesOf = (
  period: DashboardStatisticsPeriod,
  grain: BucketGrainValue,
  reading: DashboardStatisticsReading,
): z.input<typeof statisticsPointView>[] => {
  const buckets = new Map(reading.buckets.map((bucket) => [bucket.key, bucket]))
  return bucketStartsOf(period.since, period.until, grain, reading.timezone).map((start) => {
    const bucket = buckets.get(start.key)
    return {
      start: isoOf(start.at),
      sent: bucket?.sent ?? 0,
      delivered: bucket?.delivered ?? 0,
      bounced: bucket?.bounced ?? 0,
      complained: bucket?.complained ?? 0,
      failed: bucket?.failed ?? 0,
    }
  })
}

export const inspectStatistics = async (
  context: DashboardContext,
  input: z.output<typeof statisticsInput>,
): Promise<z.input<typeof statisticsView>> => {
  const period = statisticsPeriodOf(input, context.ports.now())
  checkedPeriod(period, input.grain)
  const shape = {
    object: DASHBOARD_OBJECTS.STATISTICS,
    from: isoOf(period.since),
    to: isoOf(period.until),
    grain: input.grain,
  }
  const port = context.ports.statistics
  if (!port) {
    return {
      ...shape,
      timezone: input.timezone ?? null,
      connected: false,
      totals: DASHBOARD_STATISTICS_NO_TOTALS,
      series: [],
      kinds: [],
      senders: [],
      suppressed: [],
    }
  }
  const tags = input.tag ? (statisticsTagsOf(input.tag) ?? []) : []
  const reading = await port.read(context.actor.workspaceId, {
    ...period,
    grain: input.grain,
    ...(input.sender ? { sender: input.sender } : {}),
    ...(input.recipient ? { recipient: input.recipient } : {}),
    ...(tags.length > 0 ? { tags } : {}),
    ...(input.timezone ? { timezone: input.timezone } : {}),
  })
  const narrowed = Boolean(input.sender || input.recipient || input.tag)
  return {
    ...shape,
    timezone: reading.timezone,
    connected: true,
    totals: reading.totals,
    series: seriesOf(period, input.grain, reading),
    kinds: reading.kinds,
    senders: reading.senders,
    suppressed: narrowed ? [] : reading.suppressed,
  }
}

export const metricsInspect = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.METRICS,
  call: DASHBOARD_CALLS.INSPECT,
  title: 'Retrieve platform statistics',
  description:
    'What the sending platform measured for a period: how many emails it accepted and where each of their recipients stands, as totals and as a series, with the kinds of email, the senders and the suppression list. The metrics count the events of your emails as they reach the API, and these statistics are what the sending platform measured itself.',
  ask: 'How many of our emails did the sending platform deliver this week?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.METRICS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_METRICS_STATISTICS },
  input: statisticsInput,
  output: statisticsView,
  sample: { range: TIME_RANGES.WEEK, grain: BUCKET_GRAIN_VALUES.DAY },
  run: inspectStatistics,
})
