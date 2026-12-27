import {
  DASHBOARD_DOMAIN_ACCOUNT_DETAIL,
  DASHBOARD_DOMAIN_ASKED_MARK,
  DASHBOARD_DOMAIN_ASKED_MS,
  DASHBOARD_DOMAIN_NAME_FIELD,
  DASHBOARD_DOMAIN_SHARED_DETAIL,
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_SERVER_ROW_ID,
} from '#api/constants/dashboard'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { DashboardError, refusedBecause } from '#api/lib/dashboard/errors'
import type {
  DashboardAccountDomainPort,
  DashboardDomainLinked,
  DashboardDomainPort,
  DashboardDomainRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const namedElsewhere = async (
  store: DashboardStore,
  domain: DashboardDomainRow,
): Promise<DashboardDomainRow[]> =>
  (
    await store.findMany(
      DASHBOARD_COLLECTIONS.DOMAINS,
      DASHBOARD_DOMAIN_NAME_FIELD,
      domain.name,
    )
  ).filter((other) => other.workspaceId !== domain.workspaceId)

const cameFirst = (other: DashboardDomainRow, domain: DashboardDomainRow): boolean =>
  other.platformDomainId !== null ||
  other.createdAt < domain.createdAt ||
  (other.createdAt === domain.createdAt && other.id < domain.id)

const serverOwnerAsks = async (
  store: DashboardStore,
  domain: DashboardDomainRow,
  askedBy: string | null,
): Promise<boolean> => {
  const server = await store.get(
    DASHBOARD_COLLECTIONS.SERVER,
    DASHBOARD_GLOBAL_SCOPE,
    DASHBOARD_SERVER_ROW_ID,
  )
  const userId = server?.ownerUserId
  if (!userId || askedBy === userId) return true
  const owned = await store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId: domain.workspaceId,
    filters: { userId, role: DASHBOARD_MEMBER_ROLES.OWNER },
    limit: 1,
    offset: 0,
  })
  return owned.length > 0
}

const askedMarkOf = ({ name }: DashboardDomainRow): string => `${DASHBOARD_DOMAIN_ASKED_MARK}:${name}`

const askedNoted = async (store: DashboardStore, domain: DashboardDomainRow): Promise<void> => {
  const now = Date.now()
  await store.put(DASHBOARD_COLLECTIONS.THROTTLES, {
    id: askedMarkOf(domain),
    workspaceId: domain.workspaceId,
    createdAt: now,
    updatedAt: now,
    count: 1,
  })
}

const askedLately = async (store: DashboardStore, domain: DashboardDomainRow): Promise<boolean> => {
  const mark = await store.get(
    DASHBOARD_COLLECTIONS.THROTTLES,
    domain.workspaceId,
    askedMarkOf(domain),
  )
  return mark !== null && Date.now() - mark.createdAt < DASHBOARD_DOMAIN_ASKED_MS
}

const askedForgotten = (store: DashboardStore, domain: DashboardDomainRow): Promise<boolean> =>
  store.remove(DASHBOARD_COLLECTIONS.THROTTLES, domain.workspaceId, askedMarkOf(domain))

const refusedOutright = (error: unknown): boolean =>
  error instanceof DashboardError && error.code === DASHBOARD_REFUSALS.DOMAIN_REFUSED

export const oneWorkspaceDomains = (
  store: DashboardStore,
  port: DashboardAccountDomainPort,
): DashboardDomainPort => {
  const asked = async (
    domain: DashboardDomainRow,
    askedBy: string | null,
    adding: boolean,
  ): Promise<DashboardDomainLinked> => {
    const ask = adding ? port.add : port.check
    const others = await namedElsewhere(store, domain)
    if (others.some((other) => adding || cameFirst(other, domain))) {
      throw refusedBecause(DASHBOARD_REFUSALS.DOMAIN_REFUSED, DASHBOARD_DOMAIN_SHARED_DETAIL)
    }
    if (await serverOwnerAsks(store, domain, askedBy)) return ask(domain)
    const held = await port.held(domain)
    if (held && !(await askedLately(store, domain))) {
      throw refusedBecause(DASHBOARD_REFUSALS.DOMAIN_REFUSED, DASHBOARD_DOMAIN_ACCOUNT_DETAIL)
    }
    if (!held) await askedNoted(store, domain)
    try {
      const linked = await ask(domain)
      await askedForgotten(store, domain)
      return linked
    } catch (error) {
      if (!held && refusedOutright(error)) await askedForgotten(store, domain)
      throw error
    }
  }

  return {
    add: (domain, askedBy = null) => asked(domain, askedBy, true),
    check: (domain, askedBy = null) =>
      domain.platformDomainId ? port.check(domain) : asked(domain, askedBy, false),
    remove: port.remove,
  }
}
