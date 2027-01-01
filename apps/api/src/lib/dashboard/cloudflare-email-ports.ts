import { CLOUDFLARE_EMAIL_CODES } from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_NAME } from '#api/constants/cloudflare-names'
import { cloudflareEmailReasonOf } from '#api/lib/dashboard/cloudflare-email-client'
import { cloudflareEmailAddresses, cloudflareEmailDns } from '#api/lib/dashboard/cloudflare-email-dns'
import { cloudflareEmailDomains } from '#api/lib/dashboard/cloudflare-email-domains'
import { cloudflareEmailHeadersTaken } from '#api/lib/dashboard/cloudflare-email-headers'
import {
  cloudflareEmailDeliver,
  cloudflareEmailDeliverMany,
  cloudflareEmailMail,
} from '#api/lib/dashboard/cloudflare-email-send'
import { cloudflareEmailSuppressions } from '#api/lib/dashboard/cloudflare-email-suppressions'
import { oneWorkspaceDomains } from '#api/lib/dashboard/domain-sharing'
import { ownStatistics } from '#api/lib/dashboard/own-statistics'
import { tracksHereOf } from '#api/lib/dashboard/own-tracking'
import type { DashboardCloudflareEmail } from '#api/types/interfaces/cloudflare-email'
import type { DashboardEnv, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardPlatformPorts } from '#api/types/interfaces/dashboard-platform'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'

export const cloudflareEmailPortsOf = (
  link: DashboardCloudflareEmail,
  env: DashboardEnv,
  store: DashboardStore,
  download: DashboardFileFetch,
): DashboardPlatformPorts => ({
  link: null,
  deliver: cloudflareEmailDeliver(link, download),
  scheduling: null,
  suppressions: cloudflareEmailSuppressions(link),
  statistics: ownStatistics(store, cloudflareEmailSuppressions(link), link.tools),
  deliverMany: cloudflareEmailDeliverMany(link, download),
  mail: env.MAIL_FROM ? cloudflareEmailMail(link, env, store) : null,
  domains: oneWorkspaceDomains(store, cloudflareEmailDomains(link)),
  dns: cloudflareEmailDns(link),
  domainRegions: false,
  addresses: cloudflareEmailAddresses(link),
  bulkRefusal: cloudflareEmailReasonOf(CLOUDFLARE_EMAIL_CODES.NOT_BULK),
  messageIdOf: null,
  headersTaken: cloudflareEmailHeadersTaken,
  untracked: tracksHereOf(env) ? null : CLOUDFLARE_EMAIL_NAME,
  tracksHere: tracksHereOf(env),
  writesText: false,
  sendsOnly: null,
  release: (workspaceId) => link.release(workspaceId),
  room: null,
  heldSchedule: true,
})
