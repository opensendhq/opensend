import {
  CLOUDFLARE_EMAIL_LOG_SCOPE,
  CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID,
} from '#api/constants/cloudflare-email'
import { DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import { domainsLooked } from '#api/lib/dashboard/domain-looks'
import { createLog } from '#api/lib/log'
import type { DashboardCloudflareEmail } from '#api/types/interfaces/cloudflare-email'
import type { DashboardPlatformDeps } from '#api/types/interfaces/dashboard-platform'

const log = createLog(CLOUDFLARE_EMAIL_LOG_SCOPE)

export const cloudflareEmailLooked = (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail,
): Promise<void> =>
  domainsLooked(deps, link.looks, {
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

export const cloudflareEmailLooksBegun = (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail | null,
): void => {
  if (!link || link.looks.running) return
  const running = cloudflareEmailLooked(deps, link)
    .catch((error: unknown) => {
      log.warn('cloudflare_email_looks_failed', {
        error: error instanceof Error ? error.message : String(error),
      })
    })
    .finally(() => {
      link.looks.running = null
    })
  link.looks.running = running
  deps.ports.webhooksAfter?.(running)
}
