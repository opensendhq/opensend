import type {
  DashboardBroadcastStatus,
  DashboardDomainStatus,
  DashboardEmailStatus,
} from '@repo/api/types/types/dashboard-sets'
import {
  DASHBOARD_BROADCAST_MOVING,
  DASHBOARD_EMAIL_MOVING,
  DASHBOARD_LIVE_MS,
} from '@/constants/dashboard-live'
import { DASHBOARD_INBOUND_FILE_STATES } from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import type { DashboardInboundFileState } from '@repo/api/types/types/dashboard-inbound'

export const emailPace = (status: DashboardEmailStatus | undefined): number =>
  status && DASHBOARD_EMAIL_MOVING.includes(status)
    ? DASHBOARD_LIVE_MS.FAST
    : DASHBOARD_LIVE_MS.SLOW

export const receivedPace = (states: readonly DashboardInboundFileState[]): number | false =>
  states.includes(DASHBOARD_INBOUND_FILE_STATES.PENDING) ? DASHBOARD_LIVE_MS.FAST : false

export const broadcastPace = (statuses: readonly DashboardBroadcastStatus[]): number =>
  statuses.some((status) => DASHBOARD_BROADCAST_MOVING.includes(status))
    ? DASHBOARD_LIVE_MS.FAST
    : DASHBOARD_LIVE_MS.SLOW

export const domainPace = (statuses: readonly DashboardDomainStatus[]): number =>
  statuses.includes(DASHBOARD_DOMAIN_STATUSES.PENDING)
    ? DASHBOARD_LIVE_MS.STEADY
    : DASHBOARD_LIVE_MS.SLOW
