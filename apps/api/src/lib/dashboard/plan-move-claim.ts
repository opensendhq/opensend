import {
  DASHBOARD_PLAN_MOVE_CLAIM,
  DASHBOARD_PLAN_MOVE_LEASE_MS,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_PLAN_MOVING } from '#api/constants/dashboard-refusals'
import { DASHBOARD_COLLECTIONS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { STRIPE_IDEMPOTENCY_JOIN } from '#api/constants/stripe'
import { refusedAs } from '#api/lib/dashboard/errors'
import type {
  DashboardContext,
  DashboardIdempotencyRow,
  DashboardPlanMoveRequest,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const claimOf = (
  { actor, ports }: DashboardContext,
  { planId, interval }: DashboardPlanMoveRequest,
): DashboardIdempotencyRow => {
  const now = ports.now()
  return {
    id: DASHBOARD_PLAN_MOVE_CLAIM,
    workspaceId: actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    count: 1,
    fingerprint: [planId, interval].join(STRIPE_IDEMPOTENCY_JOIN),
    answer: null,
  }
}

const isUnderWay = ({ count, updatedAt }: DashboardIdempotencyRow, now: number): boolean =>
  count > 0 && now - updatedAt < DASHBOARD_PLAN_MOVE_LEASE_MS

const claimTaken = async (
  store: DashboardStore,
  claim: DashboardIdempotencyRow,
): Promise<boolean> => {
  const { id, workspaceId, createdAt, updatedAt, fingerprint } = claim
  if (await store.insert(DASHBOARD_COLLECTIONS.IDEMPOTENCY, claim)) return true
  const held = await store.get(DASHBOARD_COLLECTIONS.IDEMPOTENCY, workspaceId, id)
  if (held && isUnderWay(held, updatedAt)) {
    if (held.fingerprint === fingerprint) return false
    throw refusedAs(DASHBOARD_REFUSALS.AMOUNT_CHANGED, DASHBOARD_PLAN_MOVING)
  }
  const won =
    held !== null &&
    (await store.amend(DASHBOARD_COLLECTIONS.IDEMPOTENCY, workspaceId, id, {
      at: updatedAt,
      when: { updatedAt: held.updatedAt },
      set: { createdAt, fingerprint, count: 1 },
    }))
  return won ? true : claimTaken(store, claim)
}

const claimLeft = async (
  { store, ports }: DashboardContext,
  { id, workspaceId, createdAt, fingerprint }: DashboardIdempotencyRow,
): Promise<void> => {
  await store.amend(DASHBOARD_COLLECTIONS.IDEMPOTENCY, workspaceId, id, {
    at: ports.now(),
    when: { createdAt, fingerprint },
    set: { count: 0 },
  })
}

export const oneMoveAtOnce = async <Answer>(
  context: DashboardContext,
  request: DashboardPlanMoveRequest,
  move: () => Promise<Answer>,
): Promise<Answer> => {
  const claim = claimOf(context, request)
  const taken = await claimTaken(context.store, claim)
  try {
    return await move()
  } finally {
    if (taken) await claimLeft(context, claim).catch(() => undefined)
  }
}
