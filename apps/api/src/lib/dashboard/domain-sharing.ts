import { DASHBOARD_DOMAIN_NAME_FIELD, DASHBOARD_DOMAIN_SHARED_DETAIL } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { refusedBecause } from '#api/lib/dashboard/errors'
import type {
  DashboardDomainPort,
  DashboardDomainRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const heldElsewhere = async (store: DashboardStore, domain: DashboardDomainRow): Promise<boolean> => {
  const named = await store.findMany(
    DASHBOARD_COLLECTIONS.DOMAINS,
    DASHBOARD_DOMAIN_NAME_FIELD,
    domain.name,
  )
  return named.some(
    (other) =>
      other.workspaceId !== domain.workspaceId &&
      (other.createdAt < domain.createdAt ||
        (other.createdAt === domain.createdAt && other.id < domain.id)),
  )
}

const refuseShared = async (store: DashboardStore, domain: DashboardDomainRow): Promise<void> => {
  if (await heldElsewhere(store, domain)) {
    throw refusedBecause(DASHBOARD_REFUSALS.DOMAIN_REFUSED, DASHBOARD_DOMAIN_SHARED_DETAIL)
  }
}

export const oneWorkspaceDomains = (
  store: DashboardStore,
  port: DashboardDomainPort,
): DashboardDomainPort => ({
  ...port,
  add: async (domain) => {
    await refuseShared(store, domain)
    return port.add(domain)
  },
  check: async (domain) => {
    if (!domain.platformDomainId) await refuseShared(store, domain)
    return port.check(domain)
  },
})
