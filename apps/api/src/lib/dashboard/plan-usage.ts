import {
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_SERVER_ROW_ID,
  DASHBOARD_PLAN_RENEWS_FIELD,
  dashboardUsageField,
} from '#api/constants/dashboard'
import {
  DASHBOARD_EXTRA_USAGE,
  DASHBOARD_LIMIT_LOOK_MS,
  DASHBOARD_MONTHLY_USAGE,
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
  DASHBOARD_SELF_HOSTED_PLAN_ID,
  DASHBOARD_SENDING_LIMITS,
  dashboardPlanAiPerDay,
  dashboardPlanAiStepsPerDay,
  dashboardPlanOffer,
  dashboardPlanWaits,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_EMAILS_ON_HOLD,
  DASHBOARD_EMAILS_ON_SERVER,
  DASHBOARD_LIMIT_ON_HOLD,
  DASHBOARD_LIMIT_ON_SERVER,
  DASHBOARD_LIMIT_OWING,
  dashboardPlanLockOf,
} from '#api/constants/dashboard-refusals'
import { DASHBOARD_SANDBOX_USAGE } from '#api/constants/dashboard-sandbox'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MODES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { refused, refusedAs } from '#api/lib/dashboard/errors'
import type { DashboardError } from '#api/lib/dashboard/errors'
import {
  extraCounted,
  extraPast,
  extraRateOf,
  extraReported,
  extraReturned,
  planRateOf,
} from '#api/lib/dashboard/extra-emails'
import { usageNoticed } from '#api/lib/dashboard/notices'
import type {
  DashboardAiRoom,
  DashboardContext,
  DashboardEmailCount,
  DashboardEmailRow,
  DashboardEmailTaking,
  DashboardPorts,
  DashboardRefusalDetail,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'

const monthOf = (at: number): number => {
  const date = new Date(at)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)
}

export const nextMonthOf = (now: number): number => {
  const date = new Date(now)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
}

export const planLimitsOf = (row: DashboardWorkspaceRow): Record<string, number> =>
  dashboardPlanOffer(row.plan.id)?.limits ?? row.plan.limits

export const planNameOf = (row: DashboardWorkspaceRow): string =>
  dashboardPlanOffer(row.plan.id)?.name ?? row.plan.name

export const stopsAtLimit = (row: DashboardWorkspaceRow): boolean =>
  extraRateOf(row) === null &&
  (dashboardPlanOffer(row.plan.id) !== null ||
    row.plan.id === DASHBOARD_SELF_HOSTED_PLAN_ID ||
    row.plan.id === DASHBOARD_UNPAID_PLAN.id)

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
  const turned = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, row.id, row.id, {
    at: now,
    when: { [DASHBOARD_PLAN_RENEWS_FIELD]: row.plan.renewsAt },
    set: {
      [DASHBOARD_PLAN_RENEWS_FIELD]: nextMonthOf(now),
      ...Object.fromEntries(DASHBOARD_MONTHLY_USAGE.map((id) => [dashboardUsageField(id), 0])),
    },
  })
  const current = turned ?? (await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, row.id, row.id))
  return withServerLimits(store, current ?? row)
}

export const workspaceNow = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<DashboardWorkspaceRow | null> => {
  const row = await store.recent(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return row ? periodOf(store, now, row) : null
}

export const workspaceStored = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<DashboardWorkspaceRow | null> => {
  const row = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return row ? periodOf(store, now, row) : null
}

export const workspaceWithRoom = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  fits: (row: DashboardWorkspaceRow) => boolean,
): Promise<DashboardWorkspaceRow | null> => {
  const seen = await workspaceNow(store, now, workspaceId)
  return seen && !fits(seen) ? workspaceStored(store, now, workspaceId) : seen
}

const limitDetailOf = (
  { plan }: DashboardWorkspaceRow,
  refusal: DashboardRefusal,
): DashboardRefusalDetail | null => {
  const sends = refusal === DASHBOARD_REFUSALS.EMAIL_LIMIT
  if (plan.id === DASHBOARD_UNPAID_PLAN.id) return dashboardPlanLockOf(plan)
  if (plan.id === DASHBOARD_SELF_HOSTED_PLAN_ID) {
    return sends ? DASHBOARD_EMAILS_ON_SERVER : DASHBOARD_LIMIT_ON_SERVER
  }
  if (sends && dashboardPlanWaits(plan)) return DASHBOARD_EMAILS_ON_HOLD
  if (plan.held) return DASHBOARD_LIMIT_ON_HOLD
  return plan.owes ? DASHBOARD_LIMIT_OWING : null
}

export const limitRefused = (
  row: DashboardWorkspaceRow,
  refusal: DashboardRefusal,
): DashboardError => {
  const detail = limitDetailOf(row, refusal)
  return detail ? refusedAs(refusal, detail) : refused(refusal)
}

export const limitRefusedNow = async (
  { store, ports, actor }: DashboardContext,
  refusal: DashboardRefusal,
): Promise<DashboardError> => {
  const row = await workspaceNow(store, ports.now(), actor.workspaceId)
  return row ? limitRefused(row, refusal) : refused(refusal)
}

export const aiPerDayNow = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<number> => {
  const row = await workspaceNow(store, now, workspaceId)
  return row ? dashboardPlanAiPerDay(row.plan.id) : 0
}

export const aiAdmits = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  calls: number,
  part: number = 1,
): Promise<boolean> => {
  const fits = ({ plan }: DashboardWorkspaceRow): boolean =>
    calls <= Math.ceil(dashboardPlanAiPerDay(plan.id) / part)
  const row = await workspaceWithRoom(store, now, workspaceId, fits)
  return row !== null && fits(row)
}

export const aiStepsAllowed = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  steps: number,
): Promise<DashboardAiRoom> => {
  const row = await workspaceWithRoom(
    store,
    now,
    workspaceId,
    ({ plan }) => steps <= dashboardPlanAiStepsPerDay(plan.id),
  )
  if (!row) return { most: 0, roomier: false }
  const { id, held, owes } = row.plan
  const most = dashboardPlanAiStepsPerDay(id)
  return { most, roomier: !held && !owes && most < DASHBOARD_MOST_AI_STEPS_PER_DAY }
}

export const emailRoomOf = (row: DashboardWorkspaceRow, limitId: DashboardLimitId): number => {
  const limit = planLimitsOf(row)[limitId]
  if (!stopsAtLimit(row) || limit === undefined) return Number.POSITIVE_INFINITY
  return Math.max(0, limit - Math.max(0, row.usage[limitId] ?? 0))
}

export const limitLookAt = (row: DashboardWorkspaceRow, now: number): number =>
  Math.min(row.plan.renewsAt, now + DASHBOARD_LIMIT_LOOK_MS)

export const countEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  limitId: DashboardLimitId,
  count: number,
): Promise<void> => {
  const now = ports.now()
  if (!(await workspaceNow(store, now, workspaceId))) return
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: now,
    add: { [dashboardUsageField(limitId)]: count },
  })
}

const stopOf = (row: DashboardWorkspaceRow, limitId: DashboardLimitId): number | undefined =>
  stopsAtLimit(row) ? planLimitsOf(row)[limitId] : undefined

const lateStopOf: typeof stopOf = (row, limitId) =>
  planRateOf(row) === null ? stopOf(row, limitId) : undefined

const takenFrom = async (
  store: DashboardStore,
  now: number,
  workspace: DashboardWorkspaceRow,
  limitId: DashboardLimitId,
  count: number,
  stop: number | undefined,
): Promise<DashboardEmailTaking | null> => {
  const field = dashboardUsageField(limitId)
  const row = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspace.id, workspace.id, {
    at: now,
    add: { [field]: count },
    ...(stop === undefined ? {} : { within: { [field]: stop } }),
  })
  if (!row) return null
  return {
    workspace: { ...workspace, plan: { ...workspace.plan, renewsAt: row.plan.renewsAt } },
    limitId,
    count,
    after: row.usage[limitId] ?? count,
  }
}

export const takeEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  limitId: DashboardLimitId,
  count: number,
  stopFor: typeof stopOf = stopOf,
): Promise<DashboardEmailTaking | null> => {
  const now = ports.now()
  const seen = await workspaceNow(store, now, workspaceId)
  const stop = seen ? stopFor(seen, limitId) : undefined
  const taking = seen && (await takenFrom(store, now, seen, limitId, count, stop))
  if (!seen || taking) return taking
  const stored = await workspaceStored(store, now, workspaceId)
  if (!stored || stopFor(stored, limitId) === stop) return null
  return takenFrom(store, now, stored, limitId, count, stopFor(stored, limitId))
}

const givenBack = (
  store: DashboardStore,
  now: number,
  workspace: DashboardWorkspaceRow,
  usageId: string,
  count: number,
): Promise<DashboardWorkspaceRow | null> =>
  store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspace.id, workspace.id, {
    at: now,
    when: { [DASHBOARD_PLAN_RENEWS_FIELD]: workspace.plan.renewsAt },
    add: { [dashboardUsageField(usageId)]: -count },
    floor: { [dashboardUsageField(usageId)]: 0 },
  })

const extraAfter = (limit: number | undefined, before: number, after: number): number =>
  extraPast(limit, after) - extraPast(limit, before)

export const countedBy = (
  { workspace, limitId, count, after }: DashboardEmailTaking,
  at: number,
): DashboardEmailCount => {
  const limit = planLimitsOf(workspace)[limitId]
  return {
    at,
    extra: planRateOf(workspace) === null ? 0 : extraAfter(limit, after - count, after),
    limit: limit ?? null,
  }
}

const extraSent = (
  { workspace, limitId, count, after }: DashboardEmailTaking,
  unsent: number,
  left: DashboardWorkspaceRow | null,
): number => {
  const limit = planLimitsOf(workspace)[limitId]
  const used = left?.usage[limitId]
  return used === undefined
    ? extraAfter(limit, after - count, after - unsent)
    : extraAfter(limit, after - count, after) + extraAfter(limit, used + unsent, used)
}

export const settleEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  taking: DashboardEmailTaking,
  sent: number,
): Promise<void> => {
  const { workspace, limitId, count, after } = taking
  const unsent = count - sent
  const left =
    unsent > 0 ? await givenBack(store, ports.now(), workspace, limitId, unsent) : null
  await extraCounted(store, ports, workspace, extraSent(taking, unsent, left))
  if (sent === 0) return
  await usageNoticed(store, ports, {
    workspace,
    limitId,
    limit: planLimitsOf(workspace)[limitId],
    before: after - count,
    after: after - unsent,
    stops: stopsAtLimit(workspace),
    rate: extraRateOf(workspace),
    plan: planNameOf(workspace),
  })
}

export const whileTaken = async <Answer>(
  store: DashboardStore,
  ports: DashboardPorts,
  taking: DashboardEmailTaking | null,
  send: () => Promise<Answer>,
): Promise<Answer> => {
  try {
    return await send()
  } catch (cause) {
    if (taking) await settleEmails(store, ports, taking, 0)
    throw cause
  }
}

export const lateCounted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { workspaceId }: DashboardEmailRow,
  count: number,
): Promise<void> => {
  const usageId = DASHBOARD_LIMIT_IDS.TRANSACTIONAL
  const taking = await takeEmails(store, ports, workspaceId, usageId, count, lateStopOf)
  if (taking) await settleEmails(store, ports, taking, count)
}

const payingRowOf = (row: DashboardWorkspaceRow): DashboardWorkspaceRow =>
  row.plan.held ? { ...row, plan: { ...row.plan, id: row.plan.held } } : row

const extrasMeasured = (row: DashboardWorkspaceRow): number =>
  DASHBOARD_SENDING_LIMITS.reduce(
    (sum, id) => sum + extraPast(planLimitsOf(row)[id], row.usage[id] ?? 0),
    0,
  )

export const uncountEmail = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
  count: number,
): Promise<void> => {
  if (count <= 0 || email.countsLater) return
  const now = ports.now()
  const workspace = await workspaceNow(store, now, email.workspaceId)
  if (!workspace) return
  const { at, extra, limit }: DashboardEmailCount = email.counted ?? {
    at: email.createdAt,
    extra: 0,
  }
  if (at < monthOf(workspace.plan.renewsAt - 1)) {
    await extraReported(store, ports, payingRowOf(workspace), -Math.min(count, extra))
    return
  }
  if (email.mode === DASHBOARD_MODES.TEST) {
    await givenBack(store, now, workspace, DASHBOARD_SANDBOX_USAGE, count)
    return
  }
  const left = await givenBack(
    store,
    now,
    workspace,
    DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
    count,
  )
  if (!left) return
  const paying = payingRowOf(left)
  const most = planLimitsOf(paying)[DASHBOARD_LIMIT_IDS.TRANSACTIONAL]
  if (limit !== undefined && limit === (most ?? null)) {
    const used = left.usage[DASHBOARD_LIMIT_IDS.TRANSACTIONAL] ?? 0
    const fewer = extraAfter(most, used, used + count)
    await extraReturned(store, ports, paying, fewer, planRateOf(paying))
    return
  }
  const spare = (left.usage[DASHBOARD_EXTRA_USAGE] ?? 0) - extrasMeasured(paying)
  await extraReturned(store, ports, paying, Math.min(count, Math.max(extra, spare)), null)
}
