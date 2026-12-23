import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_CHAINED_PER_WINDOW,
  DASHBOARD_CHAIN_KIND,
  DASHBOARD_CHAIN_WINDOW_MS,
  DASHBOARD_ECHO_SEPARATOR,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const chainIdOf = async (
  ports: DashboardPorts,
  workspaceId: string,
  email: string,
): Promise<string> => {
  const window = Math.floor(ports.now() / DASHBOARD_CHAIN_WINDOW_MS)
  const person = await ports.hash([workspaceId, email].join(DASHBOARD_ECHO_SEPARATOR))
  return [DASHBOARD_CHAIN_KIND, person, window].join(':')
}

export const chainRoomOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  email: string,
): Promise<number> => {
  const id = await chainIdOf(ports, workspaceId, email)
  const row = await store.get(DASHBOARD_COLLECTIONS.THROTTLES, DASHBOARD_GLOBAL_SCOPE, id)
  return Math.max(0, DASHBOARD_CHAINED_PER_WINDOW - (row?.count ?? 0))
}

export const chainCounted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  email: string,
  amount: number,
): Promise<void> => {
  const now = ports.now()
  const id = await chainIdOf(ports, workspaceId, email)
  await store.adjust(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    id,
    { at: now, add: { count: amount } },
    { id, workspaceId: DASHBOARD_GLOBAL_SCOPE, createdAt: now, updatedAt: now, count: 0 },
  )
}
