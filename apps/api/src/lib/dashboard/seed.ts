import {
  DASHBOARD_DAY_KEY_LENGTH,
  DASHBOARD_DAY_MS,
  DASHBOARD_LIMIT_IDS,
} from '#api/constants/dashboard'
import {
  DASHBOARD_SEED_API_KEYS,
  DASHBOARD_SEED_AUDIENCES,
  DASHBOARD_SEED_BROADCASTS,
  DASHBOARD_SEED_DOMAINS,
  DASHBOARD_SEED_EMAILS,
  DASHBOARD_SEED_LOGS,
  DASHBOARD_SEED_MARKETING_DOMAIN,
  DASHBOARD_SEED_MEMBERS,
  DASHBOARD_SEED_METRIC_DAYS,
  DASHBOARD_SEED_METRIC_DOMAINS,
  DASHBOARD_SEED_METRIC_WOBBLE,
  DASHBOARD_SEED_MINUTE_MS,
  DASHBOARD_SEED_TEMPLATES,
  DASHBOARD_SEED_WORKSPACE,
} from '#api/constants/dashboard-seed'
import {
  DASHBOARD_SEED_AUTOMATIONS,
  DASHBOARD_SEED_ENTRIES,
  DASHBOARD_SEED_EVENTS,
  DASHBOARD_SEED_EVENT_LOGS,
  DASHBOARD_SEED_FLOWS,
  DASHBOARD_SEED_RUNS,
  DASHBOARD_SEED_STATES,
} from '#api/constants/dashboard-seed-automations'
import {
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_TEMPLATE_STATUSES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardMetricDayRow,
  DashboardRow,
  DashboardSeed,
} from '#api/types/interfaces/dashboard'
import type { DashboardSeedEntry } from '#api/types/types/dashboard'
import { templateBodyOf, templateLiveVersionOf } from '#api/lib/dashboard/template-body'

const before = (now: number, minutes: number): number => now - minutes * DASHBOARD_SEED_MINUTE_MS

const beforeOrNull = (now: number, minutes: number | null): number | null =>
  minutes === null ? null : before(now, minutes)

const nextMonth = (now: number): number => {
  const date = new Date(now)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
}

const placed = <Row extends DashboardRow>(
  now: number,
  workspaceId: string,
  entries: DashboardSeedEntry<Row>[],
  finish: (row: Row) => Row = (row) => row,
): Row[] =>
  entries.map(({ age, ...fields }) =>
    finish({
      ...fields,
      workspaceId,
      createdAt: before(now, age),
      updatedAt: before(now, age),
    } as unknown as Row),
  )

const metricDays = (now: number, workspaceId: string): DashboardMetricDayRow[] => {
  const today = now - (now % DASHBOARD_DAY_MS)
  return Array.from({ length: DASHBOARD_SEED_METRIC_DAYS }, (_, back) => {
    const start = today - back * DASHBOARD_DAY_MS
    const day = new Date(start).toISOString().slice(0, DASHBOARD_DAY_KEY_LENGTH)
    const wobble = DASHBOARD_SEED_METRIC_WOBBLE[back % DASHBOARD_SEED_METRIC_WOBBLE.length] ?? 1
    return DASHBOARD_SEED_METRIC_DOMAINS.map((source): DashboardMetricDayRow => {
      const sent = Math.round(source.daily * wobble)
      const delivered = Math.round(sent * source.delivered)
      return {
        id: `${day}:${source.domain}`,
        workspaceId,
        createdAt: start,
        updatedAt: start,
        day,
        domain: source.domain,
        sent,
        delivered,
        opened: Math.round(delivered * source.opened),
        clicked: Math.round(delivered * source.clicked),
        bounced: Math.round(sent * source.bounced),
        complained: Math.round(sent * source.complained),
      }
    })
  }).flat()
}

const thisMonth = (now: number): number => {
  const date = new Date(now)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)
}

const sentBy = (days: DashboardMetricDayRow[], marketing: boolean): number =>
  days
    .filter((day) => (day.domain === DASHBOARD_SEED_MARKETING_DOMAIN) === marketing)
    .reduce((sum, day) => sum + day.sent, 0)

export const demoSeed = (now: number): DashboardSeed => {
  const { id, age, plan, usage, ...workspace } = DASHBOARD_SEED_WORKSPACE
  const days = metricDays(now, id)
  const period = days.filter((day) => day.createdAt >= thisMonth(now))
  const templates = placed(now, id, DASHBOARD_SEED_TEMPLATES, (row) => ({
    ...row,
    published:
      row.status === DASHBOARD_TEMPLATE_STATUSES.PUBLISHED
        ? { ...templateBodyOf(row), at: now }
        : null,
  }))
  return {
    workspace: {
      ...workspace,
      id,
      workspaceId: id,
      createdAt: before(now, age),
      updatedAt: before(now, age),
      plan: { ...plan, renewsAt: nextMonth(now) },
      usage: {
        ...usage,
        [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: sentBy(period, false),
        [DASHBOARD_LIMIT_IDS.MARKETING]: sentBy(period, true),
      },
    },
    rows: {
      [DASHBOARD_COLLECTIONS.MEMBERS]: placed(now, id, DASHBOARD_SEED_MEMBERS, (row) => ({
        ...row,
        invitedAt: beforeOrNull(now, row.invitedAt),
        lastActiveAt: beforeOrNull(now, row.lastActiveAt),
      })),
      [DASHBOARD_COLLECTIONS.DOMAINS]: placed(now, id, DASHBOARD_SEED_DOMAINS, (row) => ({
        ...row,
        events: row.events.map((event) => ({ ...event, at: before(now, event.at) })),
      })),
      [DASHBOARD_COLLECTIONS.API_KEYS]: placed(now, id, DASHBOARD_SEED_API_KEYS, (row) => ({
        ...row,
        lastUsedAt: beforeOrNull(now, row.lastUsedAt),
      })),
      [DASHBOARD_COLLECTIONS.EMAILS]: placed(now, id, DASHBOARD_SEED_EMAILS, (row) => ({
        ...row,
        events: row.events.map((event) => ({ ...event, at: before(now, event.at) })),
      })),
      [DASHBOARD_COLLECTIONS.AUDIENCES]: placed(now, id, DASHBOARD_SEED_AUDIENCES),
      [DASHBOARD_COLLECTIONS.BROADCASTS]: placed(now, id, DASHBOARD_SEED_BROADCASTS, (row) => ({
        ...row,
        scheduledAt: beforeOrNull(now, row.scheduledAt),
        sentAt: beforeOrNull(now, row.sentAt),
        dueAt:
          row.status === DASHBOARD_BROADCAST_STATUSES.SCHEDULED
            ? beforeOrNull(now, row.scheduledAt)
            : null,
      })),
      [DASHBOARD_COLLECTIONS.TEMPLATES]: templates,
      [DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS]: templates.flatMap(
        (row) => templateLiveVersionOf(row) ?? [],
      ),
      [DASHBOARD_COLLECTIONS.AUTOMATIONS]: placed(now, id, DASHBOARD_SEED_AUTOMATIONS, (row) => ({
        ...row,
        publishedAt: beforeOrNull(now, row.publishedAt),
      })),
      [DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS]: placed(now, id, DASHBOARD_SEED_FLOWS, (row) => ({
        ...row,
        publishedAt: beforeOrNull(now, row.publishedAt),
      })),
      [DASHBOARD_COLLECTIONS.AUTOMATION_STATES]: placed(now, id, DASHBOARD_SEED_STATES, (row) => ({
        ...row,
        lastRunAt: beforeOrNull(now, row.lastRunAt),
        dueAt: beforeOrNull(now, row.dueAt),
      })),
      [DASHBOARD_COLLECTIONS.AUTOMATION_RUNS]: placed(now, id, DASHBOARD_SEED_RUNS, (row) => ({
        ...row,
        dueAt: beforeOrNull(now, row.dueAt),
        waitingSince: beforeOrNull(now, row.waitingSince),
        finishedAt: beforeOrNull(now, row.finishedAt),
        log: row.log.map((entry) => ({ ...entry, at: before(now, entry.at) })),
      })),
      [DASHBOARD_COLLECTIONS.AUTOMATION_ENTRIES]: placed(now, id, DASHBOARD_SEED_ENTRIES),
      [DASHBOARD_COLLECTIONS.EVENTS]: placed(now, id, DASHBOARD_SEED_EVENTS, (row) => ({
        ...row,
        lastReceivedAt: beforeOrNull(now, row.lastReceivedAt),
      })),
      [DASHBOARD_COLLECTIONS.EVENT_LOGS]: placed(now, id, DASHBOARD_SEED_EVENT_LOGS),
      [DASHBOARD_COLLECTIONS.LOGS]: placed(now, id, DASHBOARD_SEED_LOGS),
      [DASHBOARD_COLLECTIONS.METRIC_DAYS]: days,
    },
  }
}
