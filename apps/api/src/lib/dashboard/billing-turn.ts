import {
  DASHBOARD_BILLING_TURN,
  DASHBOARD_BILLING_TURN_PAUSES_MS,
  DASHBOARD_PLAN_MOVE_LEASE_MS,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_PLAN_MOVING } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { refusedAs } from '#api/lib/dashboard/errors'
import { retried } from '#api/lib/dashboard/retried'
import type {
  DashboardIdempotencyRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardBillingTurn } from '#api/types/types/dashboard'

const rowOf = (
  workspaceId: string,
  fingerprint: string,
  now: number,
): DashboardIdempotencyRow => ({
  id: DASHBOARD_BILLING_TURN,
  workspaceId,
  createdAt: now,
  updatedAt: now,
  count: 1,
  fingerprint,
  answer: null,
})

const isTaken = ({ count, updatedAt }: DashboardIdempotencyRow, now: number): boolean =>
  count > 0 && now - updatedAt < DASHBOARD_PLAN_MOVE_LEASE_MS

const turnWon = async (store: DashboardStore, turn: DashboardIdempotencyRow): Promise<boolean> => {
  const { id, workspaceId, createdAt, fingerprint } = turn
  if (await store.insert(DASHBOARD_COLLECTIONS.IDEMPOTENCY, turn)) return true
  const held = await store.get(DASHBOARD_COLLECTIONS.IDEMPOTENCY, workspaceId, id)
  if (!held || isTaken(held, createdAt)) return false
  const won = await store.amend(DASHBOARD_COLLECTIONS.IDEMPOTENCY, workspaceId, id, {
    at: createdAt,
    when: { fingerprint: held.fingerprint },
    set: { createdAt, fingerprint, count: 1 },
  })
  return won !== null
}

const turnLeft = async (
  store: DashboardStore,
  workspaceId: string,
  fingerprint: string,
  now: number,
): Promise<void> => {
  await store.amend(DASHBOARD_COLLECTIONS.IDEMPOTENCY, workspaceId, DASHBOARD_BILLING_TURN, {
    at: now,
    when: { fingerprint },
    set: { count: 0 },
  })
}

export const billingTurnOf =
  (
    store: DashboardStore,
    ports: Pick<DashboardPorts, 'id' | 'now' | 'sleep'>,
  ): DashboardBillingTurn =>
  async (workspaceId, work) => {
    const fingerprint = ports.id(DASHBOARD_ID_PREFIXES.REQUEST)
    const asked = (): Promise<boolean> =>
      turnWon(store, rowOf(workspaceId, fingerprint, ports.now()))
    let isMine = await asked()
    for (const pause of DASHBOARD_BILLING_TURN_PAUSES_MS) {
      if (isMine) break
      await ports.sleep(pause)
      isMine = await asked()
    }
    if (!isMine) throw refusedAs(DASHBOARD_REFUSALS.AMOUNT_CHANGED, DASHBOARD_PLAN_MOVING)
    try {
      return await work()
    } finally {
      await retried(ports, () =>
        turnLeft(store, workspaceId, fingerprint, ports.now()),
      ).catch(() => undefined)
    }
  }
