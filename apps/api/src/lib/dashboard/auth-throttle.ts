import {
  DASHBOARD_CLIENT_ADDRESS_HEADER,
  DASHBOARD_CODE_WINDOW_MS,
  DASHBOARD_CODES_PER_NETWORK,
  DASHBOARD_CODES_PER_WINDOW,
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_NETWORK_GROUPS,
  DASHBOARD_NETWORK_SEPARATOR,
  DASHBOARD_NETWORK_UNKNOWN,
} from '#api/constants/dashboard'
import {
  DASHBOARD_PASSWORD_ATTEMPTS,
  DASHBOARD_PASSWORD_NETWORK_ATTEMPTS,
  DASHBOARD_PASSWORD_NETWORK_THROTTLE,
  DASHBOARD_PASSWORD_SUBJECT_SPLIT,
  DASHBOARD_PASSWORD_THROTTLE,
} from '#api/constants/dashboard-auth'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type {
  DashboardPorts,
  DashboardStore,
  DashboardThrottleRow,
} from '#api/types/interfaces/dashboard'

export const networkOf = (request: Request | undefined): string => {
  const address = request?.headers.get(DASHBOARD_CLIENT_ADDRESS_HEADER)?.trim().toLowerCase()
  if (!address) return DASHBOARD_NETWORK_UNKNOWN
  if (!address.includes(DASHBOARD_NETWORK_SEPARATOR)) return address
  return address
    .split(DASHBOARD_NETWORK_SEPARATOR)
    .slice(0, DASHBOARD_NETWORK_GROUPS)
    .join(DASHBOARD_NETWORK_SEPARATOR)
}

export const countedWithin = async (
  store: DashboardStore,
  ports: DashboardPorts,
  kind: string,
  subject: string,
  windowMs: number,
): Promise<number> => {
  const now = ports.now()
  const window = Math.floor(now / windowMs)
  const who = await ports.hash(`${kind}:${subject}`)
  const id = `${kind}:${who}:${window}`
  const blank: DashboardThrottleRow = {
    id,
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: now,
    updatedAt: now,
    count: 0,
  }
  await store.adjust(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    id,
    { at: now, add: { count: 1 } },
    blank,
  )
  await store.remove(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    `${kind}:${who}:${window - 2}`,
  )
  const row = await store.get(DASHBOARD_COLLECTIONS.THROTTLES, DASHBOARD_GLOBAL_SCOPE, id)
  return row?.count ?? 0
}

export const refundedWithin = async (
  store: DashboardStore,
  ports: DashboardPorts,
  kind: string,
  subject: string,
  windowMs: number,
): Promise<void> => {
  const now = ports.now()
  const who = await ports.hash(`${kind}:${subject}`)
  await store.adjust(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    `${kind}:${who}:${Math.floor(now / windowMs)}`,
    { at: now, add: { count: -1 } },
  )
}

const counted = (
  store: DashboardStore,
  ports: DashboardPorts,
  kind: string,
  subject: string,
): Promise<number> => countedWithin(store, ports, kind, subject, DASHBOARD_CODE_WINDOW_MS)

export const codeAdmitted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: string,
  request: Request | undefined,
): Promise<boolean> => {
  const fromNetwork = await counted(store, ports, 'code-network', networkOf(request))
  if (fromNetwork > DASHBOARD_CODES_PER_NETWORK) return false
  const forAddress = await counted(store, ports, 'code-email', email)
  return forAddress <= DASHBOARD_CODES_PER_WINDOW
}

export const passwordAdmitted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: string,
  request: Request | undefined,
): Promise<boolean> => {
  const network = networkOf(request)
  const fromNetwork = await counted(store, ports, DASHBOARD_PASSWORD_NETWORK_THROTTLE, network)
  if (fromNetwork > DASHBOARD_PASSWORD_NETWORK_ATTEMPTS) return false
  const pair = `${email}${DASHBOARD_PASSWORD_SUBJECT_SPLIT}${network}`
  const forPair = await counted(store, ports, DASHBOARD_PASSWORD_THROTTLE, pair)
  return forPair <= DASHBOARD_PASSWORD_ATTEMPTS
}
