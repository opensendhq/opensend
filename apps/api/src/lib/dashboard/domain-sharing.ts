import {
  DASHBOARD_DOMAIN_ACCOUNT_DETAIL,
  DASHBOARD_DOMAIN_ASKED_MARK,
  DASHBOARD_DOMAIN_ASKED_MS,
  DASHBOARD_DOMAIN_NAME_FIELD,
  DASHBOARD_DOMAIN_OWNER_DETAIL,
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

const { DOMAIN_REFUSED } = DASHBOARD_REFUSALS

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

const serverOwnerOf = async (store: DashboardStore): Promise<string | null> => {
  const server = await store.get(
    DASHBOARD_COLLECTIONS.SERVER,
    DASHBOARD_GLOBAL_SCOPE,
    DASHBOARD_SERVER_ROW_ID,
  )
  return server?.ownerUserId || null
}

const isOwnedBy = async (
  store: DashboardStore,
  workspaceId: string,
  userId: string,
): Promise<boolean> => {
  const owned = await store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId,
    filters: { userId, role: DASHBOARD_MEMBER_ROLES.OWNER },
    limit: 1,
    offset: 0,
  })
  return owned.length > 0
}

export const serverOwnerAsks = async (
  store: DashboardStore,
  domain: Pick<DashboardDomainRow, 'workspaceId'>,
  askedBy: string | null,
): Promise<boolean> => {
  const userId = await serverOwnerOf(store)
  if (!userId || askedBy === userId) return true
  return isOwnedBy(store, domain.workspaceId, userId)
}

export const serverOwnerHolds = async (
  store: DashboardStore,
  workspaceId: string,
): Promise<boolean> => {
  const userId = await serverOwnerOf(store)
  return userId !== null && isOwnedBy(store, workspaceId, userId)
}

const askedMarkOf = (account: string, { name }: DashboardDomainRow): string =>
  `${DASHBOARD_DOMAIN_ASKED_MARK}:${account}:${name}`

const askedNoted = async (
  store: DashboardStore,
  account: string,
  domain: DashboardDomainRow,
): Promise<void> => {
  const now = Date.now()
  await store.put(DASHBOARD_COLLECTIONS.THROTTLES, {
    id: askedMarkOf(account, domain),
    workspaceId: domain.workspaceId,
    createdAt: now,
    updatedAt: now,
    count: 1,
  })
}

const askedLately = async (
  store: DashboardStore,
  account: string,
  domain: DashboardDomainRow,
): Promise<boolean> => {
  const mark = await store.get(
    DASHBOARD_COLLECTIONS.THROTTLES,
    domain.workspaceId,
    askedMarkOf(account, domain),
  )
  return mark !== null && Date.now() - mark.createdAt < DASHBOARD_DOMAIN_ASKED_MS
}

const askedForgotten = (
  store: DashboardStore,
  account: string,
  domain: DashboardDomainRow,
): Promise<boolean> =>
  store.remove(DASHBOARD_COLLECTIONS.THROTTLES, domain.workspaceId, askedMarkOf(account, domain))

const unlinked = (domain: DashboardDomainRow): DashboardDomainRow => ({
  ...domain,
  platformDomainId: null,
  platformRouteId: null,
})

const refusedOutright = (error: unknown): boolean =>
  error instanceof DashboardError && error.code === DOMAIN_REFUSED

const resumable = async (
  store: DashboardStore,
  { account }: DashboardAccountDomainPort,
  domain: DashboardDomainRow,
  held: boolean,
  ask: () => Promise<DashboardDomainLinked>,
): Promise<DashboardDomainLinked> => {
  if (held && !(await askedLately(store, account, domain))) {
    throw refusedBecause(DOMAIN_REFUSED, DASHBOARD_DOMAIN_ACCOUNT_DETAIL)
  }
  if (!held) await askedNoted(store, account, domain)
  try {
    const linked = await ask()
    await askedForgotten(store, account, domain)
    return linked
  } catch (error) {
    if (!held && refusedOutright(error)) await askedForgotten(store, account, domain)
    throw error
  }
}

export const oneWorkspaceDomains = (
  store: DashboardStore,
  port: DashboardAccountDomainPort,
): DashboardDomainPort => {
  const asked = async (
    domain: DashboardDomainRow,
    askedBy: string | null,
    adding: boolean,
  ): Promise<DashboardDomainLinked> => {
    const ask = (): Promise<DashboardDomainLinked> =>
      (adding ? port.add : port.check)(domain, askedBy)
    const others = await namedElsewhere(store, domain)
    if (others.some((other) => adding || cameFirst(other, domain))) {
      throw refusedBecause(DOMAIN_REFUSED, DASHBOARD_DOMAIN_SHARED_DETAIL)
    }
    if (await serverOwnerAsks(store, domain, askedBy)) return ask()
    if (!port.held) throw refusedBecause(DOMAIN_REFUSED, DASHBOARD_DOMAIN_OWNER_DETAIL)
    const held = await port.held(domain)
    if (port.resumes) return resumable(store, port, domain, held, ask)
    if (held) throw refusedBecause(DOMAIN_REFUSED, DASHBOARD_DOMAIN_ACCOUNT_DETAIL)
    return ask()
  }

  return {
    add: (domain, askedBy = null) => asked(domain, askedBy, true),
    check: async (domain, askedBy = null) =>
      (await port.knows(domain))
        ? port.check(domain, askedBy)
        : asked(unlinked(domain), askedBy, false),
    remove: port.remove,
    ...(port.look ? { look: port.look } : {}),
    ...(port.setupUrl ? { setupUrl: port.setupUrl } : {}),
  }
}
