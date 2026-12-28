import { DASHBOARD_SENDER, DASHBOARD_SENDER_AWAITED_MS } from '#api/constants/dashboard'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import type {
  DashboardContext,
  DashboardDomainRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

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
  const [found] = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId,
    filters: { ...filters, name },
    limit: 1,
    offset: 0,
  })
  return found ?? null
}

export const senderVerified = (
  store: DashboardStore,
  workspaceId: string,
  from: string,
): Promise<DashboardDomainRow | null> =>
  domainNamed(store, workspaceId, from, { status: DASHBOARD_DOMAIN_STATUSES.VERIFIED })

export const sendingDomainOf = async (
  context: DashboardContext,
  from: string,
): Promise<DashboardDomainRow> => {
  const row = await senderVerified(context.store, context.actor.workspaceId, from)
  if (!row) throw refused(DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING)
  if (context.actor.domainId && context.actor.domainId !== row.id) {
    throw refused(DASHBOARD_REFUSALS.KEY_DOMAIN)
  }
  return row
}

export const refuseOtherDomain = async (
  { store, actor }: DashboardContext,
  nameOf: () => string | Promise<string>,
): Promise<void> => {
  const { workspaceId, domainId } = actor
  if (!domainId) return
  const [own, name] = await Promise.all([
    store.get(DASHBOARD_COLLECTIONS.DOMAINS, workspaceId, domainId),
    nameOf(),
  ])
  if (own?.name !== name) throw refused(DASHBOARD_REFUSALS.KEY_DOMAIN)
}

export const senderAwaited = async (
  store: DashboardStore,
  workspaceId: string,
  from: string,
  waitedMs: number,
): Promise<boolean> =>
  waitedMs < DASHBOARD_SENDER_AWAITED_MS &&
  (await domainNamed(store, workspaceId, from)) !== null
