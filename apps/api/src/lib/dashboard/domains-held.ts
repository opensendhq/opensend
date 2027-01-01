import { DASHBOARD_COLLECTIONS, DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import { valuesOf } from '#api/constants/sets'
import { amazonSesPlaceOf } from '#api/lib/dashboard/amazon-ses-place'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import type { DashboardDomainRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardServerSending } from '#api/types/types/dashboard-host'

const { CLOUDFLARE, OPENEMAIL, PLATFORM, SES } = DASHBOARD_SERVER_SENDINGS

export const domainsHeld = async (store: DashboardStore): Promise<DashboardDomainRow[]> => {
  const held = await Promise.all(
    valuesOf(DASHBOARD_DOMAIN_STATUSES).map((status) =>
      store.findMany(DASHBOARD_COLLECTIONS.DOMAINS, 'status', status),
    ),
  )
  return held.flat()
}

export const domainWayOf = ({
  name,
  platformDomainId,
}: DashboardDomainRow): DashboardServerSending | null => {
  if (!platformDomainId) return null
  if (cloudflarePlaceOf(platformDomainId)) return CLOUDFLARE
  if (amazonSesPlaceOf(platformDomainId)) return SES
  return platformDomainId === name ? OPENEMAIL : PLATFORM
}
