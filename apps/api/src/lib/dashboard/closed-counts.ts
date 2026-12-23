import { DASHBOARD_CLOSED_COUNTS, DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_MONTHLY_USAGE } from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const closedIdOf = async (ports: DashboardPorts, userId: string): Promise<string> =>
  `${DASHBOARD_CLOSED_COUNTS}:${await ports.hash(`${DASHBOARD_CLOSED_COUNTS}:${userId}`)}`

export const closedCountsOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  userId: string,
): Promise<Record<string, number>> => {
  const kept = await store.get(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    await closedIdOf(ports, userId),
  )
  return kept?.usage && ports.now() < kept.createdAt ? kept.usage : {}
}

export const closedCountsKept = async (
  store: DashboardStore,
  ports: DashboardPorts,
  userId: string,
  workspaceId: string,
): Promise<void> => {
  const now = ports.now()
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (!workspace || workspace.plan.id !== ports.firstPlan.id) return
  if (workspace.plan.renewsAt <= now) return
  const before = await closedCountsOf(store, ports, userId)
  await store.put(DASHBOARD_COLLECTIONS.THROTTLES, {
    id: await closedIdOf(ports, userId),
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: workspace.plan.renewsAt,
    updatedAt: now,
    count: 0,
    usage: Object.fromEntries(
      DASHBOARD_MONTHLY_USAGE.map((id) => [
        id,
        Math.max(before[id] ?? 0, workspace.usage[id] ?? 0),
      ]),
    ),
  })
}

export const closedCountsForgotten = async (
  store: DashboardStore,
  ports: DashboardPorts,
  userId: string,
): Promise<void> => {
  await store.remove(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    await closedIdOf(ports, userId),
  )
}
