import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_ANSWER_DAY_KIND,
  DASHBOARD_ANSWER_DAY_MS,
  DASHBOARD_ANSWER_THROTTLE_KIND,
  DASHBOARD_ANSWER_WINDOW_MS,
  DASHBOARD_ANSWERS_PER_DAY,
  DASHBOARD_ANSWERS_PER_WINDOW,
  DASHBOARD_ECHO_KEEP_MS,
  DASHBOARD_ECHO_KIND,
  DASHBOARD_ECHO_SEPARATOR,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { bareAddressOf } from '#api/lib/dashboard/mail-address'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardMailPath } from '#api/types/interfaces/dashboard-automations'

const echoIdOf = async (
  ports: DashboardPorts,
  { from, to }: DashboardMailPath,
): Promise<string> => {
  const path = [bareAddressOf(from), bareAddressOf(to)].join(DASHBOARD_ECHO_SEPARATOR)
  return [DASHBOARD_ECHO_KIND, await ports.hash(path)].join(':')
}

export const echoExpected = async (
  store: DashboardStore,
  ports: DashboardPorts,
  path: DashboardMailPath,
  depth: number,
): Promise<void> => {
  const now = ports.now()
  await store.put(DASHBOARD_COLLECTIONS.THROTTLES, {
    id: await echoIdOf(ports, path),
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: now,
    updatedAt: now,
    count: depth,
  })
}

export const depthOfReceived = async (
  store: DashboardStore,
  ports: DashboardPorts,
  path: DashboardMailPath,
): Promise<number> => {
  const echo = await store.get(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    await echoIdOf(ports, path),
  )
  return echo && ports.now() - echo.createdAt < DASHBOARD_ECHO_KEEP_MS ? echo.count : 0
}

export const answeredEnough = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  address: string,
): Promise<boolean> => {
  const person = [workspaceId, bareAddressOf(address)].join(DASHBOARD_ECHO_SEPARATOR)
  const answered = (kind: string, windowMs: number): Promise<number> =>
    countedWithin(store, ports, kind, person, windowMs)
  const lately = await answered(DASHBOARD_ANSWER_THROTTLE_KIND, DASHBOARD_ANSWER_WINDOW_MS)
  if (lately > DASHBOARD_ANSWERS_PER_WINDOW) return true
  return (
    (await answered(DASHBOARD_ANSWER_DAY_KIND, DASHBOARD_ANSWER_DAY_MS)) >
    DASHBOARD_ANSWERS_PER_DAY
  )
}
