import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import {
  DashboardError,
  refused,
  refusedBecause,
  waitsBecause,
} from '#api/lib/dashboard/errors'
import type { DashboardTransportResult } from '#api/types/interfaces/dashboard'

export const sendRefusalOf = ({
  detail,
  doubtful,
  unreachable,
  waitsFor,
}: DashboardTransportResult): DashboardError => {
  if (doubtful) return refused(DASHBOARD_REFUSALS.SEND_UNSURE)
  if (waitsFor) return waitsBecause(waitsFor)
  return unreachable
    ? refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    : refusedBecause(DASHBOARD_REFUSALS.SEND_REFUSED, detail)
}

export const isUnsureSend = (cause: unknown): boolean =>
  cause instanceof DashboardError && cause.code === DASHBOARD_REFUSALS.SEND_UNSURE

export const isUnreached = (cause: unknown): boolean =>
  cause instanceof DashboardError && cause.code === DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE
