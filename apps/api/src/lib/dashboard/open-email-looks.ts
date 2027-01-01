import {
  DASHBOARD_DOMAIN_RECORD_TYPES,
  DASHBOARD_DOMAIN_STATUSES,
} from '#api/constants/dashboard-sets'
import type { DashboardDomainLooksAsk } from '#api/types/interfaces/dashboard-domain-looks'
import type { DashboardPlatformDeps } from '#api/types/interfaces/dashboard-platform'
import { domainLooksBegun, domainsLooked } from '#api/lib/dashboard/domain-looks'
import type { DashboardOpenEmail } from '#api/types/interfaces/open-email'
import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import { domainWayOf } from '#api/lib/dashboard/domains-held'

const askOf = (link: DashboardOpenEmail): DashboardDomainLooksAsk => ({
  now: link.tools.now,
  from: link.looks.from,
  isOurs: (row) => domainWayOf(row) === DASHBOARD_SERVER_SENDINGS.OPENEMAIL,
  isWaiting: ({ records }) =>
    records.some(
      ({ type, status }) =>
        type === DASHBOARD_DOMAIN_RECORD_TYPES.MX && status !== DASHBOARD_DOMAIN_STATUSES.VERIFIED,
    ),
})

export const openEmailLooked = (
  deps: DashboardPlatformDeps,
  link: DashboardOpenEmail,
): Promise<void> => domainsLooked(deps, link.looks, askOf(link))

export const openEmailLooksBegun = (
  deps: DashboardPlatformDeps,
  link: DashboardOpenEmail | null,
): void => {
  if (link) domainLooksBegun(deps, link.looks, askOf(link))
}
