import {
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_PLAN_RENEWS_FIELD,
  dashboardUsageField,
} from '#api/constants/dashboard'
import {
  DASHBOARD_EXTRA_BEFORE_END_MS,
  DASHBOARD_EXTRA_DRAFT_MOST_MS,
  DASHBOARD_EXTRA_DRAFT_MS,
  DASHBOARD_EXTRA_GIVEN_UP_MS,
  DASHBOARD_EXTRA_ID_JOIN,
  DASHBOARD_EXTRA_LAST_DAY_MS,
  DASHBOARD_EXTRA_LEASE_MS,
  DASHBOARD_EXTRA_REPORT_LANES,
  DASHBOARD_EXTRA_REPORTS_PER_TICK,
  DASHBOARD_EXTRA_RETRIES_SOON,
  DASHBOARD_EXTRA_RETRY_LATE_MS,
  DASHBOARD_EXTRA_RETRY_MOST_MS,
  DASHBOARD_EXTRA_RETRY_MS,
  DASHBOARD_EXTRA_TICK_MS,
  DASHBOARD_EXTRA_TOLD_LATE_MS,
  DASHBOARD_EXTRA_WINDOW_MS,
} from '#api/constants/dashboard-extra-emails'
import {
  DASHBOARD_EXTRA_COST_USAGE,
  DASHBOARD_EXTRA_USAGE,
  dashboardPlanOffer,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS, DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingPort,
  DashboardCustomerLeaving,
  DashboardPlanRow,
  DashboardPorts,
  DashboardStore,
  DashboardUsageReportRow,
  DashboardUsageTold,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const planRateOf = ({ customerId, plan }: DashboardWorkspaceRow): number | null =>
  customerId && plan.subscriptionId ? (dashboardPlanOffer(plan.id)?.extraEmailCents ?? null) : null

export const extraRateOf = (row: DashboardWorkspaceRow): number | null =>
  row.plan.owes ? null : planRateOf(row)

export const countsWhenItLeaves = (row: DashboardWorkspaceRow, at: number | null): boolean =>
  at !== null &&
  extraRateOf(row) !== null &&
  at <= (row.plan.paidUntil ?? 0) - DASHBOARD_EXTRA_LAST_DAY_MS

export const extraPast = (limit: number | undefined, used: number): number =>
  limit === undefined ? 0 : Math.max(0, used - limit)

export const planEndOf = ({ cancelsAt, next }: DashboardPlanRow): number | null =>
  cancelsAt ?? next?.startsAt ?? null

const addedTo = async (store: DashboardStore, report: DashboardUsageReportRow): Promise<boolean> =>
  (await store.amend(DASHBOARD_COLLECTIONS.USAGE_REPORTS, report.workspaceId, report.id, {
    at: report.updatedAt,
    when: { dueAt: report.dueAt, customerId: report.customerId },
    add: { count: report.count },
    set: { until: report.until },
  })) !== null

const reportKept = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspace: DashboardWorkspaceRow,
  customerId: string,
  count: number,
): Promise<void> => {
  const { id: workspaceId } = workspace
  const now = ports.now()
  const begins = Math.floor(now / DASHBOARD_EXTRA_WINDOW_MS) * DASHBOARD_EXTRA_WINDOW_MS
  const report: DashboardUsageReportRow = {
    id: [DASHBOARD_ID_PREFIXES.USAGE_REPORT, workspaceId, begins].join(DASHBOARD_EXTRA_ID_JOIN),
    workspaceId,
    createdAt: now,
    updatedAt: now,
    customerId,
    count,
    until: planEndOf(workspace.plan),
    dueAt: begins + 2 * DASHBOARD_EXTRA_WINDOW_MS,
    tries: 0,
  }
  if (await addedTo(store, report)) return
  if (await store.insert(DASHBOARD_COLLECTIONS.USAGE_REPORTS, report)) return
  if (await addedTo(store, report)) return
  await store.insert(DASHBOARD_COLLECTIONS.USAGE_REPORTS, {
    ...report,
    id: ports.id(DASHBOARD_ID_PREFIXES.USAGE_REPORT),
  })
}

export const extraReported = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspace: DashboardWorkspaceRow,
  count: number,
): Promise<void> => {
  const { customerId } = workspace
  if (count === 0 || planRateOf(workspace) === null || !customerId) return
  await reportKept(store, ports, workspace, customerId, count)
}

const extraNoted = (
  store: DashboardStore,
  ports: DashboardPorts,
  { id, plan }: DashboardWorkspaceRow,
  count: number,
  cost: number,
  least?: number,
): Promise<DashboardWorkspaceRow | null> => {
  const extraField = dashboardUsageField(DASHBOARD_EXTRA_USAGE)
  const costField = dashboardUsageField(DASHBOARD_EXTRA_COST_USAGE)
  return store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, id, id, {
    at: ports.now(),
    when: { [DASHBOARD_PLAN_RENEWS_FIELD]: plan.renewsAt },
    add: { [extraField]: count, [costField]: cost },
    ...(least === undefined ? {} : { floor: { [extraField]: least, [costField]: least } }),
  })
}

export const extraCounted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspace: DashboardWorkspaceRow,
  count: number,
): Promise<void> => {
  const rate = planRateOf(workspace)
  if (count === 0 || rate === null) return
  await Promise.all([
    extraReported(store, ports, workspace, count),
    extraNoted(store, ports, workspace, count, count * rate, 0),
  ])
}

export const extraReturned = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspace: DashboardWorkspaceRow,
  count: number,
  rate: number | null,
): Promise<void> => {
  const { usage } = workspace
  const charged = usage[DASHBOARD_EXTRA_USAGE] ?? 0
  if (count <= 0 || charged <= 0 || planRateOf(workspace) === null) return
  const each = rate ?? (usage[DASHBOARD_EXTRA_COST_USAGE] ?? 0) / charged
  const costOf = (emails: number): number => Math.round(emails * each)
  const noted = await extraNoted(store, ports, workspace, -count, -costOf(count))
  const tooMany = Math.min(count, Math.max(0, -(noted?.usage[DASHBOARD_EXTRA_USAGE] ?? 0)))
  if (tooMany > 0) await extraNoted(store, ports, workspace, tooMany, costOf(tooMany))
  await extraReported(store, ports, workspace, tooMany - count)
}

const retryAfter = (tries: number): number =>
  tries < DASHBOARD_EXTRA_RETRIES_SOON
    ? Math.min(DASHBOARD_EXTRA_RETRY_MOST_MS, DASHBOARD_EXTRA_RETRY_MS * 2 ** Math.min(tries, 16))
    : DASHBOARD_EXTRA_RETRY_LATE_MS

const usageOf = (
  { id, customerId, until, count }: DashboardUsageReportRow,
  now: number,
): DashboardUsageTold => ({
  id,
  customerId,
  at: until === null ? now : Math.min(now, until - DASHBOARD_EXTRA_BEFORE_END_MS),
  count,
})

const told = async (
  billing: DashboardBillingPort,
  report: DashboardUsageReportRow,
  now: number,
): Promise<boolean> => {
  if (report.count === 0) return true
  try {
    await billing.report(usageOf(report, now))
    return true
  } catch {
    return false
  }
}

const reportsKept = (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<DashboardUsageReportRow[]> =>
  store.rows(DASHBOARD_COLLECTIONS.USAGE_REPORTS, {
    workspaceId,
    since: now - DASHBOARD_EXTRA_GIVEN_UP_MS,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })

export const planEndTold = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  until: number | null,
): Promise<void> => {
  if (until === null) return
  const waiting = (await reportsKept(store, now, workspaceId)).filter(
    (report) => report.dueAt !== null && report.until === null && report.createdAt < until,
  )
  await Promise.all(
    waiting.map(({ id }) =>
      store.amend(DASHBOARD_COLLECTIONS.USAGE_REPORTS, workspaceId, id, {
        at: now,
        when: { until: null },
        set: { until },
      }),
    ),
  )
}

const isLate = ({ createdAt, until }: DashboardUsageReportRow, now: number): boolean =>
  until === null
    ? now - createdAt >= DASHBOARD_EXTRA_TOLD_LATE_MS
    : now - until >= DASHBOARD_EXTRA_DRAFT_MS

export const customerLeaving = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  customerId: string,
): Promise<DashboardCustomerLeaving> => {
  const now = ports.now()
  const rows = await reportsKept(store, now, workspaceId)
  const counted = rows.filter((row) => row.count > 0 && row.customerId === customerId)
  return {
    customerId,
    reports: counted.filter(({ dueAt }) => dueAt !== null).map((row) => usageOf(row, now)),
    lately: counted.some(({ updatedAt }) => now - updatedAt < DASHBOARD_EXTRA_DRAFT_MOST_MS),
  }
}

const reportSettled = async (
  store: DashboardStore,
  ports: DashboardPorts,
  billing: DashboardBillingPort,
  report: DashboardUsageReportRow,
): Promise<boolean> => {
  const { id, workspaceId, count, tries } = report
  const now = ports.now()
  const age = now - report.createdAt
  const done = await told(billing, report, now)
  const lost = !done && age >= DASHBOARD_EXTRA_GIVEN_UP_MS
  if (lost) log.error('extra_emails_lost', { workspaceId, id, count })
  if (done && count > 0 && isLate(report, now)) {
    log.warn('extra_emails_told_late', { workspaceId, id, count, tries })
  }
  await store.adjust(DASHBOARD_COLLECTIONS.USAGE_REPORTS, workspaceId, id, {
    at: ports.now(),
    set: {
      tries: tries + 1,
      dueAt: done || lost ? null : ports.now() + retryAfter(tries),
      ...(lost ? { lost } : {}),
    },
  })
  return done
}

export const reportExtraEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const { billing } = ports
  if (!billing) return 0
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.USAGE_REPORTS,
    now,
    now + DASHBOARD_EXTRA_LEASE_MS,
    DASHBOARD_EXTRA_REPORTS_PER_TICK,
  )
  let reported = 0
  const left = await takeTurns(
    due,
    { lanes: DASHBOARD_EXTRA_REPORT_LANES, until: now + DASHBOARD_EXTRA_TICK_MS, now: ports.now },
    async (report) => {
      if (await reportSettled(store, ports, billing, report)) reported += 1
    },
    ({ customerId }) => customerId,
  )
  await handBack(store, DASHBOARD_COLLECTIONS.USAGE_REPORTS, left, ports.now)
  return reported
}
