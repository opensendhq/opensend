import { DASHBOARD_SERVER_SENDING_SECRETS, DASHBOARD_SERVER_WAYS } from '@/constants/dashboard-server'
import type { DashboardServerWay } from '@/types/interfaces/dashboard-server'
import type { DashboardApiServerSending } from '@/types/types/dashboard-api'
import { amazonSesRegionOf } from '@repo/api/constants/amazon-ses-names'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'

export const dashboardServerWayOf = (
  sending: Pick<DashboardApiServerSending, 'running' | 'amazonSesRegion'> | undefined,
): DashboardServerWay | null => {
  const running = sending?.running
  const way = (running && DASHBOARD_SERVER_WAYS[running]) ?? null
  if (!way || running !== DASHBOARD_SERVER_SENDINGS.SES) return way
  return { ...way, receives: amazonSesRegionOf(sending?.amazonSesRegion)?.receives ?? way.receives }
}

export const dashboardUntrackedBy = (
  sending: Pick<DashboardApiServerSending, 'running' | 'amazonSesRegion' | 'tracking'> | undefined,
): string | null =>
  sending?.tracking === false ? (dashboardServerWayOf(sending)?.name ?? null) : null

export const dashboardServerKeyUnread = (
  sending: DashboardApiServerSending | undefined,
): boolean => {
  if (!sending?.way || sending.running === sending.way) return false
  return DASHBOARD_SERVER_SENDING_SECRETS[sending.way]?.saved(sending) ?? false
}

export const dashboardListsDropped = (
  sending: Pick<DashboardApiServerSending, 'running' | 'amazonSesRegion' | 'domains'> | undefined,
  way: DashboardServerSending,
  region: string,
): boolean => {
  const { SES } = DASHBOARD_SERVER_SENDINGS
  if (sending?.running !== SES || sending.domains) return false
  return way !== SES || (sending.amazonSesRegion !== null && region !== sending.amazonSesRegion)
}

export const dashboardListsAtRisk = (
  sending: Pick<DashboardApiServerSending, 'running' | 'domains'> | undefined,
  way: DashboardServerSending,
  accessKeyId: string,
): boolean => {
  const { SES } = DASHBOARD_SERVER_SENDINGS
  if (sending?.running !== SES || sending.domains) return false
  return way === SES && accessKeyId.trim() !== ''
}
