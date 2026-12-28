import {
  DASHBOARD_CODE_WINDOW_MS,
  DASHBOARD_CODES_PER_NETWORK,
  DASHBOARD_CODES_PER_WINDOW,
  DASHBOARD_GLOBAL_SCOPE,
} from '#api/constants/dashboard'
import {
  DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS,
  DASHBOARD_PASSWORD_ACCOUNT_THROTTLE,
  DASHBOARD_PASSWORD_ATTEMPTS,
  DASHBOARD_PASSWORD_NETWORK_ATTEMPTS,
  DASHBOARD_PASSWORD_NETWORK_THROTTLE,
  DASHBOARD_PASSWORD_SET_THROTTLE,
  DASHBOARD_PASSWORD_SUBJECT_SPLIT,
  DASHBOARD_PASSWORD_THROTTLE,
} from '#api/constants/dashboard-auth'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { clientNetworkOf } from '#api/lib/client-network'
import type {
  DashboardPorts,
  DashboardStore,
  DashboardThrottleRow,
} from '#api/types/interfaces/dashboard'

export const countedWithin = async (
  store: DashboardStore,
  ports: DashboardPorts,
  kind: string,
  subject: string,
  windowMs: number,
  amount: number = 1,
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
    { at: now, add: { count: amount } },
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

export const spentUntil = async (
  store: DashboardStore,
  ports: DashboardPorts,
  kind: string,
  subject: string,
  windowMs: number,
  most: number,
): Promise<number | null> => {
  const window = Math.floor(ports.now() / windowMs)
  const who = await ports.hash(`${kind}:${subject}`)
  const row = await store.get(
    DASHBOARD_COLLECTIONS.THROTTLES,
    DASHBOARD_GLOBAL_SCOPE,
    `${kind}:${who}:${window}`,
  )
  return (row?.count ?? 0) >= most ? (window + 1) * windowMs : null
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
  const fromNetwork = await counted(store, ports, 'code-network', clientNetworkOf(request))
  if (fromNetwork > DASHBOARD_CODES_PER_NETWORK) return false
  const forAddress = await counted(store, ports, 'code-email', email)
  return forAddress <= DASHBOARD_CODES_PER_WINDOW
}

export const passwordAdmitted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: string,
  request: Request | undefined,
  networkKnown?: () => Promise<boolean>,
): Promise<boolean> => {
  const network = clientNetworkOf(request)
  const fromNetwork = await counted(store, ports, DASHBOARD_PASSWORD_NETWORK_THROTTLE, network)
  if (fromNetwork > DASHBOARD_PASSWORD_NETWORK_ATTEMPTS) return false
  const timesSet = await countedWithin(
    store,
    ports,
    DASHBOARD_PASSWORD_SET_THROTTLE,
    email,
    DASHBOARD_CODE_WINDOW_MS,
    0,
  )
  const account = `${email}${DASHBOARD_PASSWORD_SUBJECT_SPLIT}${timesSet}`
  const pair = `${account}${DASHBOARD_PASSWORD_SUBJECT_SPLIT}${network}`
  const forPair = await counted(store, ports, DASHBOARD_PASSWORD_THROTTLE, pair)
  if (forPair > DASHBOARD_PASSWORD_ATTEMPTS) return false
  const forAccount = await counted(store, ports, DASHBOARD_PASSWORD_ACCOUNT_THROTTLE, account)
  if (forAccount <= DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS) return true
  return networkKnown ? networkKnown() : false
}

export const passwordTriesForgotten = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: string,
): Promise<void> => {
  await counted(store, ports, DASHBOARD_PASSWORD_SET_THROTTLE, email)
}
