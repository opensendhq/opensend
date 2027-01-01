import { DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { senderDomainName } from '#api/lib/dashboard/sender'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardInboxRow } from '#api/types/interfaces/dashboard-inboxes'

export const inboxAddressDropped = async (
  { addresses }: DashboardPorts,
  address: string | null,
): Promise<void> => {
  if (addresses && address) await addresses.drop(address)
}

export const inboxAddressesKept = async (
  ports: DashboardPorts,
  { address, receivingAddress }: Pick<DashboardInboxRow, 'address' | 'receivingAddress'>,
): Promise<void> => {
  const { addresses } = ports
  if (!addresses) return
  if (receivingAddress) await addresses.keep(receivingAddress)
  try {
    await addresses.keep(address)
  } catch (error) {
    await inboxAddressDropped(ports, receivingAddress)
    throw error
  }
}

const isAtHome = async (
  store: DashboardStore,
  { workspaceId, address }: Pick<DashboardInboxRow, 'workspaceId' | 'address'>,
): Promise<boolean> => {
  const held = await store.findMany(
    DASHBOARD_COLLECTIONS.DOMAINS,
    DASHBOARD_DOMAIN_NAME_FIELD,
    senderDomainName(address),
  )
  return held.some((domain) => domain.workspaceId === workspaceId)
}

export const inboxAddressesDropped = async (
  store: DashboardStore,
  ports: DashboardPorts,
  inbox: DashboardInboxRow,
): Promise<void> => {
  if (!ports.addresses) return
  if (await isAtHome(store, inbox)) await inboxAddressDropped(ports, inbox.address)
  await inboxAddressDropped(ports, inbox.receivingAddress)
}
