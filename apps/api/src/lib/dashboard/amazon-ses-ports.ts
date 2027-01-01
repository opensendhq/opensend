import { AMAZON_SES_SUSPENDED, amazonSesReceivesNothing } from '#api/constants/amazon-ses'
import { amazonSesDomains } from '#api/lib/dashboard/amazon-ses-domains'
import { amazonSesHeadersTaken } from '#api/lib/dashboard/amazon-ses-headers'
import { amazonSesMessageIdOf } from '#api/lib/dashboard/amazon-ses-place'
import {
  amazonSesDeliver,
  amazonSesDeliverMany,
  amazonSesMail,
} from '#api/lib/dashboard/amazon-ses-send'
import { amazonSesSuppressions } from '#api/lib/dashboard/amazon-ses-suppressions'
import { oneWorkspaceDomains } from '#api/lib/dashboard/domain-sharing'
import { ownStatistics } from '#api/lib/dashboard/own-statistics'
import type { DashboardAmazonSes } from '#api/types/interfaces/amazon-ses'
import type { DashboardEnv, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardPlatformPorts } from '#api/types/interfaces/dashboard-platform'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'

export const amazonSesPortsOf = (
  link: DashboardAmazonSes,
  env: DashboardEnv,
  store: DashboardStore,
  download: DashboardFileFetch,
): DashboardPlatformPorts => ({
  link: null,
  deliver: amazonSesDeliver(link, download),
  scheduling: null,
  suppressions: amazonSesSuppressions(link),
  statistics: ownStatistics(store, amazonSesSuppressions(link), link.tools),
  deliverMany: amazonSesDeliverMany(link, download),
  mail: env.MAIL_FROM ? amazonSesMail(link, env, store) : null,
  domains: oneWorkspaceDomains(store, amazonSesDomains(link)),
  dns: null,
  domainRegions: false,
  addresses: null,
  bulkRefusal: null,
  messageIdOf: (providerId) => amazonSesMessageIdOf(providerId, link.region),
  headersTaken: amazonSesHeadersTaken,
  untracked: null,
  tracksHere: false,
  writesText: false,
  sendsOnly: link.receives ? null : amazonSesReceivesNothing(link.region),
  release: (workspaceId) => link.release(workspaceId),
  room: async (_workspaceId, domain) => {
    const room = await link.pace.room()
    if (room.waitsFor === AMAZON_SES_SUSPENDED) link.doubted.add(domain)
    return room
  },
  heldSchedule: true,
})
