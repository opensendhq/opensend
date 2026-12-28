import type {
  DashboardDomainStatus,
  DashboardEmailStatus,
} from '@repo/api/types/types/dashboard-sets'
import type { DashboardApiBroadcast, DashboardApiThreadEmail } from '@/types/types/dashboard-api'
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

export const threadPace = (
  emails: readonly Pick<DashboardApiThreadEmail, 'status'>[] | undefined,
): number =>
  emails?.some(({ status }) => status !== null && DASHBOARD_EMAIL_MOVING.includes(status))
    ? DASHBOARD_LIVE_MS.FAST
    : DASHBOARD_LIVE_MS.STEADY

export const receivedPace = (states: readonly DashboardInboundFileState[]): number | false =>
  states.includes(DASHBOARD_INBOUND_FILE_STATES.PENDING) ? DASHBOARD_LIVE_MS.FAST : false

export const broadcastPace = (
  broadcasts: readonly Pick<DashboardApiBroadcast, 'status' | 'pausedReason'>[],
): number =>
  broadcasts.some(
    ({ status, pausedReason }) =>
      pausedReason === null && DASHBOARD_BROADCAST_MOVING.includes(status),
  )
    ? DASHBOARD_LIVE_MS.FAST
    : DASHBOARD_LIVE_MS.SLOW

export const domainPace = (statuses: readonly DashboardDomainStatus[]): number =>
  statuses.includes(DASHBOARD_DOMAIN_STATUSES.PENDING)
    ? DASHBOARD_LIVE_MS.STEADY
    : DASHBOARD_LIVE_MS.SLOW
