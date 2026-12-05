import {
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_SERVER_ROW_ID,
  DASHBOARD_USAGE_FIELD,
} from '#api/constants/dashboard'
import {
  DASHBOARD_EXTRA_USAGE,
  DASHBOARD_MONTHLY_USAGE,
  DASHBOARD_SELF_HOSTED_PLAN_ID,
  DASHBOARD_USAGE_LEASE_MS,
  DASHBOARD_USAGE_REPORTS_PER_TICK,
  dashboardPlanOffer,
  dashboardUsageReportId,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import type {
  DashboardCountedEmails,
  DashboardPorts,
  DashboardStore,
  DashboardUsageReportRow,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'

export const nextMonthOf = (now: number): number => {
  const date = new Date(now)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
}

export const planLimitsOf = (row: DashboardWorkspaceRow): Record<string, number> =>
  dashboardPlanOffer(row.plan.id)?.limits ?? row.plan.limits

export const planNameOf = (row: DashboardWorkspaceRow): string =>
  dashboardPlanOffer(row.plan.id)?.name ?? row.plan.name

export const extraRateOf = (row: DashboardWorkspaceRow): number | null | undefined =>
  dashboardPlanOffer(row.plan.id)?.extraEmailCents

export const stopsAtLimit = (row: DashboardWorkspaceRow): boolean =>
  extraRateOf(row) === null || row.plan.id === DASHBOARD_SELF_HOSTED_PLAN_ID

export const withServerLimits = async (
  store: DashboardStore,
  row: DashboardWorkspaceRow,
): Promise<DashboardWorkspaceRow> => {
  if (row.plan.id !== DASHBOARD_SELF_HOSTED_PLAN_ID) return row
  const server = await store.get(
    DASHBOARD_COLLECTIONS.SERVER,
    DASHBOARD_GLOBAL_SCOPE,
    DASHBOARD_SERVER_ROW_ID,
  )
  return server ? { ...row, plan: { ...row.plan, limits: server.limits } } : row
}

export const periodOf = async (
  store: DashboardStore,
  now: number,
  row: DashboardWorkspaceRow,
): Promise<DashboardWorkspaceRow> => {
  if (now < row.plan.renewsAt) return withServerLimits(store, row)
  const renewed = await store.put(DASHBOARD_COLLECTIONS.WORKSPACES, {
    ...row,
    updatedAt: now,
    plan: { ...row.plan, renewsAt: nextMonthOf(now) },
    usage: Object.fromEntries(
      Object.entries(row.usage).filter(([id]) => !DASHBOARD_MONTHLY_USAGE.includes(id)),
    ),
  })
  return withServerLimits(store, renewed)
}

export const workspaceNow = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<DashboardWorkspaceRow | null> => {
  const row = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return row ? periodOf(store, now, row) : null
}

export const emailRoomOf = (row: DashboardWorkspaceRow, limitId: DashboardLimitId): number => {
  const limit = planLimitsOf(row)[limitId]
  if (!stopsAtLimit(row) || limit === undefined) return Number.POSITIVE_INFINITY
  return Math.max(0, limit - (row.usage[limitId] ?? 0))
}

export const refuseWhenSpent = (
  row: DashboardWorkspaceRow,
  limitId: DashboardLimitId,
  amount: number,
): void => {
  if (amount > emailRoomOf(row, limitId)) throw refused(DASHBOARD_REFUSALS.EMAIL_LIMIT)
}

const extraWithin = (used: number, count: number, limit: number): number =>
  Math.max(0, used + count - limit) - Math.max(0, used - limit)

export const countEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  limitId: DashboardLimitId,
  items: DashboardCountedEmails[],
): Promise<void> => {
  const now = ports.now()
  const total = items.reduce((sum, item) => sum + item.count, 0)
  if (total === 0) return
  const row = await workspaceNow(store, now, workspaceId)
  if (!row) return
  const limit = planLimitsOf(row)[limitId]
  const charged = typeof extraRateOf(row) === 'number' && limit !== undefined
  const reports: DashboardUsageReportRow[] = []
  let used = row.usage[limitId] ?? 0
  for (const item of items) {
    const units = charged ? extraWithin(used, item.count, limit) : 0
    used += item.count
    if (units > 0) {
      reports.push({
        id: dashboardUsageReportId(item.id),
        workspaceId,
        createdAt: now,
        updatedAt: now,
        limitId,
        units,
        dueAt: item.dueAt ?? now,
      })
    }
  }
  const extra = reports.reduce((sum, report) => sum + report.units, 0)
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: now,
    add: {
      [`${DASHBOARD_USAGE_FIELD}.${limitId}`]: total,
      ...(extra > 0 ? { [`${DASHBOARD_USAGE_FIELD}.${DASHBOARD_EXTRA_USAGE}`]: extra } : {}),
    },
  })
  if (reports.length > 0 && ports.billing) {
    await store.putMany(DASHBOARD_COLLECTIONS.USAGE_REPORTS, reports)
  }
}

export const uncountEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  limitId: DashboardLimitId,
  item: DashboardCountedEmails,
): Promise<void> => {
  const reportId = dashboardUsageReportId(item.id)
  const waiting = await store.get(DASHBOARD_COLLECTIONS.USAGE_REPORTS, workspaceId, reportId)
  const unsent = waiting && waiting.dueAt !== null ? waiting : null
  if (unsent) await store.remove(DASHBOARD_COLLECTIONS.USAGE_REPORTS, workspaceId, reportId)
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: ports.now(),
    add: {
      [`${DASHBOARD_USAGE_FIELD}.${limitId}`]: -item.count,
      ...(unsent ? { [`${DASHBOARD_USAGE_FIELD}.${DASHBOARD_EXTRA_USAGE}`]: -unsent.units } : {}),
    },
  })
}

export const reportExtraEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const billing = ports.billing
  if (!billing) return 0
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.USAGE_REPORTS,
    now,
    now + DASHBOARD_USAGE_LEASE_MS,
    DASHBOARD_USAGE_REPORTS_PER_TICK,
  )
  if (due.length === 0) return 0
  try {
    await billing.usage(
      due.map((report) => ({
        id: report.id,
        workspaceId: report.workspaceId,
        units: report.units,
        at: report.createdAt,
      })),
    )
  } catch {
    return 0
  }
  await store.putMany(
    DASHBOARD_COLLECTIONS.USAGE_REPORTS,
    due.map((report) => ({ ...report, updatedAt: now, dueAt: null })),
  )
  return due.length
}
