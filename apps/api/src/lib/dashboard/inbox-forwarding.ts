import {
  DASHBOARD_FORWARD_ADDRESS,
  DASHBOARD_FORWARD_LOCAL,
  DASHBOARD_INBOX_RECEIVING_FIELD,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_ADDRESS_AT } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import { domainNamed } from '#api/lib/dashboard/inbox-access'
import { inboxAt } from '#api/lib/dashboard/inbox-rows'
import { untaggedAddressOf } from '#api/lib/dashboard/mail-address'
import { receivingRecordOf } from '#api/lib/dashboard/receiving-record'
import { senderDomainName } from '#api/lib/dashboard/sender'
import type {
  DashboardContext,
  DashboardDomainRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardArrivalPlace,
  DashboardInboxRow,
} from '#api/types/interfaces/dashboard-inboxes'

export const isForwardAddress = (address: string): boolean =>
  DASHBOARD_FORWARD_ADDRESS.test(address)

const receives = (domain: DashboardDomainRow | null): boolean =>
  receivingRecordOf(domain)?.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED

const isUnder = (name: string, domain: string): boolean => name.endsWith(`.${domain}`)

const ownPlaceFor = async (
  { store, actor }: DashboardContext,
  domain: string,
): Promise<string | null> => {
  const rows = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId: actor.workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
    oldestFirst: true,
  })
  const open = rows.filter(receives)
  const near = open.find(({ name }) => isUnder(name, domain))
  return (near ?? open[0])?.name ?? null
}

export const forwardPlaceFor = async (
  context: DashboardContext,
  domain: string,
): Promise<string | null> =>
  context.ports.forwardingDomain ?? (await ownPlaceFor(context, domain))

export const forwardAddressFor = async (
  context: DashboardContext,
  domain: string,
): Promise<string> => {
  const place = await forwardPlaceFor(context, domain)
  if (!place) throw refused(DASHBOARD_REFUSALS.FORWARDING_OFF)
  return `${context.ports.secret(DASHBOARD_FORWARD_LOCAL)}${DASHBOARD_ADDRESS_AT}${place}`
}

export const isForwardedHere = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { workspaceId, receivingAddress, forwardedAt }: DashboardInboxRow,
): Promise<boolean> => {
  if (!receivingAddress || forwardedAt === null) return false
  const place = senderDomainName(receivingAddress)
  return place === ports.forwardingDomain || receives(await domainNamed(store, workspaceId, place))
}

export const arrivalPlaceOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  arrival: Pick<DashboardArrivalPlace, 'workspaceId' | 'to' | 'domain'>,
): Promise<DashboardArrivalPlace | null> => {
  const { workspaceId, domain } = arrival
  const address = untaggedAddressOf(arrival.to)
  const inbox = isForwardAddress(address)
    ? await store.find(
        DASHBOARD_COLLECTIONS.INBOXES,
        DASHBOARD_INBOX_RECEIVING_FIELD,
        address,
      )
    : null
  const shared = domain === ports.forwardingDomain
  if (inbox && (shared || inbox.workspaceId === workspaceId)) {
    return {
      inbox,
      workspaceId: inbox.workspaceId,
      to: inbox.address,
      domain: inbox.domain,
      forwarded: true,
    }
  }
  if (shared && isForwardAddress(address)) return null
  return { ...arrival, inbox: await inboxAt(store, workspaceId, address), forwarded: false }
}

export const forwardNoted = async (
  { store, ports }: Pick<DashboardContext, 'store' | 'ports'>,
  { id, workspaceId, receivingAddress, forwardedAt }: DashboardInboxRow,
): Promise<void> => {
  if (forwardedAt !== null) return
  const now = ports.now()
  await store.amend(DASHBOARD_COLLECTIONS.INBOXES, workspaceId, id, {
    at: now,
    when: { [DASHBOARD_INBOX_RECEIVING_FIELD]: receivingAddress },
    set: { forwardedAt: now },
  })
}
