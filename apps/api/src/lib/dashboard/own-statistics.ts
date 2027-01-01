import {
  DASHBOARD_RECIPIENT_OUTCOMES,
  DASHBOARD_STATISTICS_KEPT_MAX,
  DASHBOARD_STATISTICS_KEPT_MS_MAX,
  DASHBOARD_STATISTICS_KINDS,
  DASHBOARD_STATISTICS_LISTED_KEY,
  DASHBOARD_STATISTICS_LISTED_MAX,
  DASHBOARD_STATISTICS_LISTED_MS,
  DASHBOARD_STATISTICS_LISTED_PATIENCE_MS,
  DASHBOARD_STATISTICS_LOG_SCOPE,
  DASHBOARD_STATISTICS_NO_TOTALS,
  DASHBOARD_STATISTICS_REST,
  DASHBOARD_STATISTICS_ROWS_AT_ONCE,
  DASHBOARD_STATISTICS_SENDERS_MAX,
  DASHBOARD_STATISTICS_TAG_SEPARATOR,
} from '#api/constants/dashboard-statistics'
import type {
  DashboardBucketStart,
  DashboardRecipientStanding,
  DashboardStatisticsBucket,
  DashboardStatisticsKept,
  DashboardStatisticsPort,
  DashboardStatisticsQuery,
  DashboardStatisticsReading,
  DashboardStatisticsSuppressed,
  DashboardStatisticsTally,
  DashboardStatisticsTools,
} from '#api/types/interfaces/dashboard-statistics'
import type {
  DashboardEmailRow,
  DashboardStore,
  DashboardSuppressionPort,
} from '#api/types/interfaces/dashboard'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { recipientAddressesOf, recipientStandingsOf } from '#api/lib/dashboard/recipient-outcomes'
import type { DashboardSuppressionReason } from '#api/types/types/dashboard-sets'
import { bucketStartsOf } from '#api/lib/dashboard/statistics-days'
import { letterAddressOf } from '#api/lib/dashboard/letter-files'
import { DASHBOARD_BODY_FIELDS } from '#api/constants/dashboard'
import { begun } from '#api/lib/dashboard/ask-once'
import { createLog } from '#api/lib/log'

const log = createLog(DASHBOARD_STATISTICS_LOG_SCOPE)

const answers = new WeakMap<DashboardStore, Map<string, DashboardStatisticsKept<unknown>>>()

const keptIn = (store: DashboardStore): Map<string, DashboardStatisticsKept<unknown>> => {
  const known = answers.get(store)
  if (known) return known
  const made = new Map<string, DashboardStatisticsKept<unknown>>()
  answers.set(store, made)
  return made
}

const askedLately = <Answer>(
  store: DashboardStore,
  { now }: DashboardStatisticsTools,
  key: string,
  least: number,
  ask: () => Promise<Answer>,
): Promise<Answer> => {
  const held = keptIn(store)
  const known = held.get(key) as DashboardStatisticsKept<Answer> | undefined
  const from = now()
  if (known && from < known.until) return known.answer
  const made: DashboardStatisticsKept<Answer> = {
    until: Number.POSITIVE_INFINITY,
    answer: begun(ask()),
  }
  held.delete(key)
  held.set(key, made)
  const [oldest] = held.keys()
  if (held.size > DASHBOARD_STATISTICS_KEPT_MAX && oldest !== undefined) held.delete(oldest)
  return made.answer.then(
    (answer) => {
      const to = now()
      const rest = Math.max(least, (to - from) * DASHBOARD_STATISTICS_REST)
      made.until = to + Math.min(rest, DASHBOARD_STATISTICS_KEPT_MS_MAX)
      return answer
    },
    (cause: unknown) => {
      if (held.get(key) === made) held.delete(key)
      throw cause
    },
  )
}

const wasHandedOver = ({ providerId, scheduledAt, status, mode, outcomes }: DashboardEmailRow) => {
  const { CANCELED, FAILED } = DASHBOARD_EMAIL_STATUSES
  if (mode === DASHBOARD_MODES.TEST || status === CANCELED) return false
  return status !== FAILED || providerId !== null || scheduledAt !== null || outcomes !== undefined
}

const isInDoubt = ({ providerId, scheduledAt, status }: DashboardEmailRow): boolean =>
  status === DASHBOARD_EMAIL_STATUSES.QUEUED && providerId === null && scheduledAt === null

const carriesTag = ({ tags }: DashboardEmailRow, wanted: string): boolean => {
  const at = wanted.indexOf(DASHBOARD_STATISTICS_TAG_SEPARATOR)
  const name = at < 0 ? wanted : wanted.slice(0, at)
  return Object.hasOwn(tags, name) && (at < 0 || tags[name] === wanted.slice(at + 1))
}

const senderOf = ({ from }: DashboardEmailRow): string => letterAddressOf(from).email.toLowerCase()

const fits = (
  row: DashboardEmailRow,
  people: DashboardRecipientStanding[],
  { sender, recipient, tags = [] }: DashboardStatisticsQuery,
): boolean =>
  (!sender || senderOf(row) === sender) &&
  (!recipient || people.length > 0) &&
  tags.every((tag) => carriesTag(row, tag))

const peopleOf = (
  row: DashboardEmailRow,
  recipient: string | undefined,
): DashboardRecipientStanding[] => {
  const people = recipientStandingsOf(row)
  if (!recipient) return people
  if (!recipientAddressesOf(row).includes(recipient)) return []
  return [people.find(({ address }) => address === recipient) ?? { address: null, outcome: null }]
}

const added = <Name extends string>(counts: Map<Name, number>, name: Name): void => {
  counts.set(name, (counts.get(name) ?? 0) + 1)
}

const rankedOf = <Name extends string>(counts: Map<Name, number>): [Name, number][] =>
  [...counts].toSorted(([one, few], [other, many]) => many - few || one.localeCompare(other))

const newTally = (query: DashboardStatisticsQuery): DashboardStatisticsTally => ({
  starts: bucketStartsOf(query.since, query.until, query.grain, query.timezone ?? null),
  at: 0,
  totals: { ...DASHBOARD_STATISTICS_NO_TOTALS },
  buckets: new Map(),
  kinds: new Map(),
  senders: new Map(),
})

const bucketAt = (
  tally: DashboardStatisticsTally,
  at: number,
): DashboardStatisticsBucket | null => {
  const isOver = (start: DashboardBucketStart | undefined): boolean =>
    start !== undefined && start.at <= at
  while (isOver(tally.starts[tally.at + 1])) tally.at += 1
  const key = tally.starts[tally.at]?.key
  if (key === undefined) return null
  const held = tally.buckets.get(key)
  if (held) return held
  const made = { key, sent: 0, delivered: 0, bounced: 0, complained: 0, failed: 0 }
  tally.buckets.set(key, made)
  return made
}

const counted = (
  tally: DashboardStatisticsTally,
  row: DashboardEmailRow,
  query: DashboardStatisticsQuery,
): void => {
  if (!wasHandedOver(row)) return
  const people = peopleOf(row, query.recipient)
  if (!fits(row, people, query)) return
  const { MARKETING, TRANSACTIONAL } = DASHBOARD_STATISTICS_KINDS
  const { totals } = tally
  const bucket = bucketAt(tally, row.createdAt)
  totals.sent += 1
  totals.recipients += people.length
  if (bucket) bucket.sent += 1
  added(tally.kinds, row.broadcastId || row.marketing ? MARKETING : TRANSACTIONAL)
  added(tally.senders, senderOf(row))
  for (const { address, outcome } of people) {
    const isUnknown = isInDoubt(row) || (Boolean(query.recipient) && address === null)
    if (outcome === null) totals[isUnknown ? 'uncertain' : 'pending'] += 1
    else if (outcome !== DASHBOARD_RECIPIENT_OUTCOMES.SUPPRESSED) {
      totals[outcome] += 1
      if (bucket) bucket[outcome] += 1
    }
  }
}

const emailsCounted = async (
  store: DashboardStore,
  tools: DashboardStatisticsTools,
  workspaceId: string,
  query: DashboardStatisticsQuery,
): Promise<Omit<DashboardStatisticsReading, 'suppressed'>> => {
  const tally = newTally(query)
  let last: DashboardEmailRow | undefined
  for (;;) {
    const rows: DashboardEmailRow[] = await store.rows(DASHBOARD_COLLECTIONS.EMAILS, {
      workspaceId,
      since: last?.createdAt ?? query.since,
      until: query.until - 1,
      without: DASHBOARD_BODY_FIELDS,
      oldestFirst: true,
      ...(last ? { after: last.id } : {}),
      limit: DASHBOARD_STATISTICS_ROWS_AT_ONCE,
      offset: 0,
    })
    for (const row of rows) counted(tally, row, query)
    last = rows.at(-1)
    if (!last || rows.length < DASHBOARD_STATISTICS_ROWS_AT_ONCE) break
    await tools.wait(0)
  }
  return {
    timezone: query.timezone ?? null,
    totals: tally.totals,
    buckets: [...tally.buckets.values()],
    kinds: rankedOf(tally.kinds).map(([kind, sent]) => ({ kind, sent })),
    senders: rankedOf(tally.senders)
      .slice(0, DASHBOARD_STATISTICS_SENDERS_MAX)
      .map(([address, sent]) => ({ address, sent })),
  }
}

const listCounted = async (
  port: DashboardSuppressionPort,
  workspaceId: string,
): Promise<DashboardStatisticsSuppressed[]> => {
  const counts = new Map<DashboardSuppressionReason, number>()
  let cursor: string | undefined
  let read = 0
  while (read < DASHBOARD_STATISTICS_LISTED_MAX) {
    const page = await port.list(workspaceId, {
      limit: port.pageMost,
      ...(cursor ? { cursor } : {}),
    })
    for (const { reason } of page.items) added(counts, reason)
    read += port.pageMost
    if (!page.hasMore || !page.next) break
    cursor = page.next
  }
  return rankedOf(counts).map(([reason, addresses]) => ({ reason, addresses }))
}

export const ownStatistics = (
  store: DashboardStore,
  suppressions: DashboardSuppressionPort | null,
  tools: DashboardStatisticsTools,
): DashboardStatisticsPort => {
  const listedFor = async (workspaceId: string): Promise<DashboardStatisticsSuppressed[]> => {
    if (!suppressions) return []
    const counting = askedLately(
      store,
      tools,
      JSON.stringify([DASHBOARD_STATISTICS_LISTED_KEY, workspaceId]),
      DASHBOARD_STATISTICS_LISTED_MS,
      () => listCounted(suppressions, workspaceId),
    ).catch((cause: unknown): DashboardStatisticsSuppressed[] => {
      log.warn('statistics_list_uncounted', { workspaceId, cause })
      return []
    })
    const late = tools
      .wait(DASHBOARD_STATISTICS_LISTED_PATIENCE_MS)
      .then((): DashboardStatisticsSuppressed[] => [])
    return Promise.race([counting, late])
  }

  return {
    countsHere: true,
    read: async (workspaceId, query) => {
      const { since, until, grain, sender, recipient, tags, timezone } = query
      const isNarrowed = Boolean(sender || recipient || tags?.length)
      const [reading, suppressed] = await Promise.all([
        askedLately(
          store,
          tools,
          JSON.stringify([workspaceId, since, until, grain, sender, recipient, tags, timezone]),
          0,
          () => emailsCounted(store, tools, workspaceId, query),
        ),
        isNarrowed ? [] : listedFor(workspaceId),
      ])
      return { ...reading, suppressed }
    },
  }
}
