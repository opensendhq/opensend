import { DASHBOARD_INBOX_AT } from '@/constants/dashboard-inbox-copy'
import type {
  DashboardInboxDomain,
  DashboardInboxStartValues,
} from '@/types/interfaces/dashboard-inboxes'
import type { DashboardServerWay } from '@/types/interfaces/dashboard-server'
import type { DashboardApiDomain } from '@/types/types/dashboard-api'
import type { DashboardApiDomainDns } from '@/types/types/dashboard-dns'
import { DASHBOARD_DNS_STATES } from '@repo/api/constants/dashboard-dns'
import {
  DASHBOARD_INBOX_LOCAL,
  DASHBOARD_INBOX_LOCAL_MAX,
} from '@repo/api/constants/dashboard-inboxes'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { bareAddressOf } from '@repo/api/mail-address'
import { receivingRecordOf } from '@repo/api/receiving-record'

export const inboxDomainsOf = (
  domains: readonly DashboardApiDomain[] | undefined,
  turnsOn: boolean,
): DashboardInboxDomain[] =>
  (domains ?? []).map((domain) => {
    const record = receivingRecordOf(domain)
    return {
      name: domain.name,
      receives: record?.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED,
      sendsOnly: record === null,
      turnsOn,
    }
  })

export const inboxesNeverArrive = (
  domains: readonly DashboardInboxDomain[],
  way: DashboardServerWay | null,
): boolean =>
  way !== null &&
  !way.receives &&
  domains.length > 0 &&
  domains.every(({ sendsOnly }) => sendsOnly)

export const inboxReceivingSetUp = (
  way: DashboardServerWay | null,
  dns: DashboardApiDomainDns | undefined,
): boolean | null => (way?.receiver && dns ? dns.state === DASHBOARD_DNS_STATES.READY : null)

export const inboxLocalOf = (typed: string): string => typed.trim().toLowerCase()

export const inboxLocalFits = (typed: string): boolean => {
  const local = inboxLocalOf(typed)
  return local.length <= DASHBOARD_INBOX_LOCAL_MAX && DASHBOARD_INBOX_LOCAL.test(local)
}

export const inboxStartTyped = (
  values: DashboardInboxStartValues,
  typed: string,
  domains: readonly DashboardInboxDomain[],
): DashboardInboxStartValues => {
  const [local = '', domain] = bareAddressOf(typed).split(DASHBOARD_INBOX_AT)
  if (domain === undefined) return { ...values, local: typed }
  const known = domains.find(({ name }) => name === domain)
  return known ? { ...values, local, domain: known.name } : { ...values, local: typed }
}

export const inboxDomainOf = (
  values: DashboardInboxStartValues,
  domains: readonly DashboardInboxDomain[],
): DashboardInboxDomain | undefined =>
  domains.find(({ name }) => name === values.domain) ??
  domains.find(({ receives }) => receives) ??
  domains[0]

export const inboxForwards = (
  values: DashboardInboxStartValues,
  domain: DashboardInboxDomain,
): boolean => !domain.receives && (domain.sendsOnly || values.forwarding)

export const inboxAddressOf = (local: string, domain: string): string =>
  `${inboxLocalOf(local)}${DASHBOARD_INBOX_AT}${domain}`
