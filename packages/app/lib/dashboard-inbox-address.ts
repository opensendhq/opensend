import { DASHBOARD_INBOX_AT } from '@/constants/dashboard-inbox-copy'
import type { DashboardInboxStartValues } from '@/types/interfaces/dashboard-inboxes'
import type { DashboardApiDomain } from '@/types/types/dashboard-api'
import {
  DASHBOARD_INBOX_LOCAL,
  DASHBOARD_INBOX_LOCAL_MAX,
} from '@repo/api/constants/dashboard-inboxes'
import { bareAddressOf } from '@repo/api/mail-address'
import { receivingRecordOf } from '@repo/api/receiving-record'

export const receivingDomainsOf = (
  domains: readonly DashboardApiDomain[] | undefined,
): string[] => (domains ?? []).filter((domain) => receivingRecordOf(domain)).map(({ name }) => name)

export const inboxLocalOf = (typed: string): string => typed.trim().toLowerCase()

export const inboxLocalFits = (typed: string): boolean => {
  const local = inboxLocalOf(typed)
  return local.length <= DASHBOARD_INBOX_LOCAL_MAX && DASHBOARD_INBOX_LOCAL.test(local)
}

export const inboxStartTyped = (
  values: DashboardInboxStartValues,
  typed: string,
  domains: readonly string[],
): DashboardInboxStartValues => {
  const [local = '', domain] = bareAddressOf(typed).split(DASHBOARD_INBOX_AT)
  if (domain === undefined) return { ...values, local: typed }
  const known = domains.find((name) => name === domain)
  return known ? { ...values, local, domain: known } : { ...values, local: typed }
}

export const inboxDomainOf = (
  values: DashboardInboxStartValues,
  domains: readonly string[],
): string | undefined => domains.find((name) => name === values.domain) ?? domains[0]

export const inboxAddressOf = (local: string, domain: string): string =>
  `${inboxLocalOf(local)}${DASHBOARD_INBOX_AT}${domain}`
