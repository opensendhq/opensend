import {
  DASHBOARD_ANGLED_ADDRESS,
  DASHBOARD_SENDER,
  DASHBOARD_SENDER_AWAITED_MS,
} from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS, DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import type { DashboardDomainRow, DashboardStore } from '#api/types/interfaces/dashboard'

export const senderDomainName = (from: string): string => {
  const found = DASHBOARD_SENDER.exec(from.trim())
  return (found?.[1] ?? found?.[2] ?? '').toLowerCase()
}

const domainNamed = async (
  store: DashboardStore,
  workspaceId: string,
  from: string,
  filters: Record<string, string> = {},
): Promise<DashboardDomainRow | null> => {
  const name = senderDomainName(from)
  if (!name) return null
  const found = await store.list(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId,
    filters: { ...filters, name },
    limit: 1,
    offset: 0,
  })
  return found.rows[0] ?? null
}

export const senderVerified = (
  store: DashboardStore,
  workspaceId: string,
  from: string,
): Promise<DashboardDomainRow | null> =>
  domainNamed(store, workspaceId, from, { status: DASHBOARD_DOMAIN_STATUSES.VERIFIED })

export const senderAwaited = async (
  store: DashboardStore,
  workspaceId: string,
  from: string,
  waitedMs: number,
): Promise<boolean> =>
  waitedMs < DASHBOARD_SENDER_AWAITED_MS &&
  (await domainNamed(store, workspaceId, from)) !== null

export const bareAddressOf = (text: string): string =>
  (DASHBOARD_ANGLED_ADDRESS.exec(text)?.[1] ?? text).trim().toLowerCase()

export const holdsOneAddress = (text: string): boolean => DASHBOARD_SENDER.test(text.trim())
