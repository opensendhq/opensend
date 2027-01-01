import { OPEN_EMAIL_NAME } from '#api/constants/open-email'
import { oneWorkspaceDomains } from '#api/lib/dashboard/domain-sharing'
import { fileDownload } from '#api/lib/dashboard/file-download'
import { openEmailDns } from '#api/lib/dashboard/open-email-dns'
import { openEmailDomains } from '#api/lib/dashboard/open-email-domains'
import { openEmailHeadersTaken } from '#api/lib/dashboard/open-email-headers'
import {
  openEmailDeliver,
  openEmailDeliverMany,
  openEmailMail,
  openEmailRoom,
} from '#api/lib/dashboard/open-email-send'
import { openEmailSuppressions } from '#api/lib/dashboard/open-email-suppressions'
import { ownStatistics } from '#api/lib/dashboard/own-statistics'
import { tracksHereOf } from '#api/lib/dashboard/own-tracking'
import type { DashboardEnv, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardPlatformPorts } from '#api/types/interfaces/dashboard-platform'
import type { DashboardOpenEmail } from '#api/types/interfaces/open-email'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'

export const openEmailPortsOf = (
  link: DashboardOpenEmail,
  env: DashboardEnv,
  store?: DashboardStore,
  download: DashboardFileFetch = fileDownload(),
): DashboardPlatformPorts => ({
  link: null,
  deliver: openEmailDeliver(link, download),
  scheduling: null,
  suppressions: openEmailSuppressions(link),
  statistics: store ? ownStatistics(store, openEmailSuppressions(link), link.tools) : null,
  deliverMany: openEmailDeliverMany(link, download),
  mail: env.MAIL_FROM && store ? openEmailMail(link, env, store) : null,
  domains: store ? oneWorkspaceDomains(store, openEmailDomains(link)) : openEmailDomains(link),
  dns: openEmailDns(link),
  domainRegions: false,
  addresses: null,
  bulkRefusal: null,
  messageIdOf: null,
  headersTaken: openEmailHeadersTaken,
  untracked: tracksHereOf(env) ? null : OPEN_EMAIL_NAME,
  tracksHere: tracksHereOf(env),
  writesText: false,
  sendsOnly: null,
  release: (workspaceId) => link.release(workspaceId),
  room: openEmailRoom(link),
  heldSchedule: true,
})
