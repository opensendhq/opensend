import { CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID } from '#api/constants/cloudflare-email'
import { DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import { domainLooksBegun, domainsLooked } from '#api/lib/dashboard/domain-looks'
import type { DashboardCloudflareEmail } from '#api/types/interfaces/cloudflare-email'
import type { DashboardDomainLooksAsk } from '#api/types/interfaces/dashboard-domain-looks'
import type { DashboardPlatformDeps } from '#api/types/interfaces/dashboard-platform'

const askOf = (link: DashboardCloudflareEmail): DashboardDomainLooksAsk => ({
  now: link.tools.now,
  from: link.looks.from,
  isOurs: ({ platformDomainId }) => cloudflarePlaceOf(platformDomainId) !== null,
  isWaiting: (row) => {
    const { heard, receiving } = link.marksOf(row)
    if (!heard && link.address) return true
    return (
      receiving !== null &&
      row.records.some(
        ({ id, status }) =>
          id.startsWith(CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID) &&
          status !== DASHBOARD_DOMAIN_STATUSES.VERIFIED,
      )
    )
  },
})

export const cloudflareEmailLooked = (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail,
): Promise<void> => domainsLooked(deps, link.looks, askOf(link))

export const cloudflareEmailLooksBegun = (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail | null,
): void => {
  if (link) domainLooksBegun(deps, link.looks, askOf(link))
}
