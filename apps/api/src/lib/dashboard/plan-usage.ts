import {
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_SERVER_ROW_ID,
  DASHBOARD_PLAN_RENEWS_FIELD,
  dashboardUsageField,
} from '#api/constants/dashboard'
import {
  DASHBOARD_LARGEST_PLAN,
  DASHBOARD_LIMIT_LOOK_MS,
  DASHBOARD_MONTHLY_USAGE,
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
  DASHBOARD_SELF_HOSTED_PLAN_ID,
  dashboardPlanAiPerDay,
  dashboardPlanAiStepsPerDay,
  dashboardPlanOffer,
  dashboardPlanWaits,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_NO_EXTRAS } from '#api/constants/dashboard-month-counts'
import {
  DASHBOARD_EMAILS_ON_HOLD,
  DASHBOARD_EMAILS_ON_SERVER,
  DASHBOARD_LIMIT_ON_HOLD,
  DASHBOARD_LIMIT_ON_SERVER,
  DASHBOARD_LIMIT_OWING,
  DASHBOARD_STORAGE_ON_LARGEST,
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
  extraRateOf,
  extraReported,
  planRateOf,
} from '#api/lib/dashboard/extra-emails'
import {
  countChange,
  extrasPlus,
  extrasMoved,
  isOfThisMonth,
  monthTurned,
  placeNow,
} from '#api/lib/dashboard/month-counts'
import { usageNoticed } from '#api/lib/dashboard/notices'
import { retried } from '#api/lib/dashboard/retried'
import type {
  DashboardAiRoom,
  DashboardContext,
  DashboardCountPlace,
  DashboardEmailCount,
  DashboardEmailRow,
  DashboardEmailTaking,
  DashboardEmailsBack,
  DashboardExtras,
  DashboardPorts,
  DashboardRefusalDetail,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'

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
      ...monthTurned(row, now),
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
  if (plan.id === DASHBOARD_LARGEST_PLAN) {
    return refusal === DASHBOARD_REFUSALS.STORAGE_FULL ? DASHBOARD_STORAGE_ON_LARGEST : null
  }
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
  const place = placeNow(workspace, limitId)
  const row = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspace.id, workspace.id, {
    at: now,
    when: { [DASHBOARD_PLAN_RENEWS_FIELD]: workspace.plan.renewsAt },
    add: countChange(workspace, place, count),
    ...(stop === undefined ? {} : { within: { [dashboardUsageField(limitId)]: stop } }),
  })
  if (!row) return null
  return {
    workspace,
    stored: row,
    place,
    count,
    after: row.usage[limitId] ?? count,
    extra: extrasMoved(row, place, count),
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
  if (!stored) return null
  const isFull =
    stopFor(stored, limitId) === stop && stored.plan.renewsAt === seen.plan.renewsAt
  return isFull ? null : takenFrom(store, now, stored, limitId, count, stopFor(stored, limitId))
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

const uncounted = async (
  store: DashboardStore,
  now: number,
  workspace: DashboardWorkspaceRow,
  place: DashboardCountPlace,
  count: number,
): Promise<DashboardEmailsBack | null> => {
  const add = countChange(workspace, place, -count)
  if (Object.keys(add).length === 0) return { workspace, extra: DASHBOARD_NO_EXTRAS }
  const row = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspace.id, workspace.id, {
    at: now,
    when: { [DASHBOARD_PLAN_RENEWS_FIELD]: workspace.plan.renewsAt },
    add,
    floor: { [dashboardUsageField(place.limitId)]: 0 },
  })
  return row && { workspace: row, extra: extrasMoved(row, place, -count) }
}

const takenBack = (
  store: DashboardStore,
  ports: DashboardPorts,
  workspace: DashboardWorkspaceRow,
  place: DashboardCountPlace,
  count: number,
): Promise<DashboardEmailsBack | null> =>
  retried(ports, async () => {
    const now = ports.now()
    const back = await uncounted(store, now, workspace, place, count)
    if (back) return back
    const stored = await workspaceStored(store, now, workspace.id)
    return stored && uncounted(store, now, stored, place, count)
  })

const extrasTold = async (
  store: DashboardStore,
  ports: DashboardPorts,
  rows: DashboardWorkspaceRow[],
  { at }: DashboardCountPlace,
  extra: DashboardExtras,
): Promise<void> => {
  const paying = rows.find((row) => planRateOf(row) !== null)
  if (!paying) return
  if (isOfThisMonth(paying, at)) await extraCounted(store, ports, paying, extra)
  else await extraReported(store, ports, paying, extra.emails)
}

export const countedBy = ({
  place: { at, stretch },
}: DashboardEmailTaking): DashboardEmailCount => ({ at, stretch })

export const settleEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  taking: DashboardEmailTaking,
  sent: number,
): Promise<void> => {
  const { workspace, stored, place, count, after, extra } = taking
  const { limitId } = place
  const unsent = count - sent
  const back = unsent > 0 ? await takenBack(store, ports, workspace, place, unsent) : null
  const rows = [back?.workspace ?? stored, workspace]
  await extrasTold(store, ports, rows, place, back ? extrasPlus(extra, back.extra) : extra)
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

export const uncountEmail = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
  count: number,
): Promise<void> => {
  if (count <= 0 || email.countsLater) return
  const now = ports.now()
  const workspace = await retried(ports, () => workspaceNow(store, now, email.workspaceId))
  if (!workspace) return
  const { at, stretch }: DashboardEmailCount = email.counted ?? { at: email.createdAt }
  if (email.mode === DASHBOARD_MODES.TEST) {
    if (!isOfThisMonth(workspace, at)) return
    await givenBack(store, now, workspace, DASHBOARD_SANDBOX_USAGE, count)
    return
  }
  const place = { at, stretch, limitId: DASHBOARD_LIMIT_IDS.TRANSACTIONAL }
  const back = await takenBack(store, ports, workspace, place, count)
  if (back) await extrasTold(store, ports, [payingRowOf(back.workspace)], place, back.extra)
}
