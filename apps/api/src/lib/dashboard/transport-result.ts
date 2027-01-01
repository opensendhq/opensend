import { DASHBOARD_SENDS_UNSURE_DETAIL } from '#api/constants/dashboard-service-sends'
import { DASHBOARD_EMAIL_STATUSES } from '#api/constants/dashboard-sets'
import type { DashboardOutgoing, DashboardTransportResult } from '#api/types/interfaces/dashboard'

export const letterCanWait = ({ email, drawn }: DashboardOutgoing): boolean =>
  Boolean(email.broadcastId || email.automation || drawn)

export const takenWith = (messageId: string): DashboardTransportResult => ({
  accepted: true,
  detail: '',
  providerId: messageId,
  status: DASHBOARD_EMAIL_STATUSES.QUEUED,
})

export const takenUnsure = (): DashboardTransportResult => ({
  accepted: true,
  detail: DASHBOARD_SENDS_UNSURE_DETAIL,
  providerId: null,
  status: DASHBOARD_EMAIL_STATUSES.SENT,
})

export const refusedWith = (detail: string): DashboardTransportResult => ({
  accepted: false,
  detail,
  providerId: null,
})

export const listedWith = (detail: string): DashboardTransportResult => ({
  ...refusedWith(detail),
  listed: true,
})

export const unreachedWith = (detail: string): DashboardTransportResult => ({
  ...refusedWith(detail),
  unreachable: true,
})

export const deferredWith = (detail: string): DashboardTransportResult => ({
  ...unreachedWith(detail),
  deferred: true,
})

export const doubtfulWith = (detail: string): DashboardTransportResult => ({
  ...unreachedWith(detail),
  doubtful: true,
})

export const waitingWith = (reason: string): DashboardTransportResult => ({
  ...deferredWith(reason),
  waitsFor: reason,
})

export const standingWith = (reason: string): DashboardTransportResult => ({
  ...waitingWith(reason),
  stands: true,
})

export const waitReasonOf = ({ doubtful, waitsFor }: DashboardTransportResult): string | null =>
  doubtful ? DASHBOARD_SENDS_UNSURE_DETAIL : (waitsFor ?? null)
