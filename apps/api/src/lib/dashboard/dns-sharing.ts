import type { DashboardDnsPort } from '#api/types/interfaces/dashboard-dns'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import { serverOwnerHolds } from '#api/lib/dashboard/domain-sharing'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'

export const serverOwnersDns = (
  store: DashboardStore,
  port: DashboardDnsPort,
): DashboardDnsPort => {
  const isOwners = (workspaceId: string): Promise<boolean> => serverOwnerHolds(store, workspaceId)

  const forOwners = async <Answer>(
    workspaceId: string,
    ask: () => Promise<Answer>,
  ): Promise<Answer> => {
    if (!(await isOwners(workspaceId))) throw refused(DASHBOARD_REFUSALS.DNS_OFF)
    return ask()
  }

  return {
    ...port,
    connections: async (workspaceId) =>
      (await isOwners(workspaceId)) ? port.connections(workspaceId) : null,
    zone: async (domain) => ((await isOwners(domain.workspaceId)) ? port.zone(domain) : null),
    connect: (workspaceId, returnUrl) =>
      forOwners(workspaceId, () => port.connect(workspaceId, returnUrl)),
    claim: (workspaceId, code) => forOwners(workspaceId, () => port.claim(workspaceId, code)),
    disconnect: (workspaceId, id) => forOwners(workspaceId, () => port.disconnect(workspaceId, id)),
    publish: (domain, choice) => forOwners(domain.workspaceId, () => port.publish(domain, choice)),
  }
}
