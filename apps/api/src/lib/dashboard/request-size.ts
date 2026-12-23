import { MIB } from '#api/constants/images'
import {
  DASHBOARD_PLATFORM_MAX_BYTES,
  DASHBOARD_PLATFORM_OUTCOME_STATUS,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_BILLING_MAX_BYTES } from '#api/constants/dashboard-plans'
import {
  DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES,
  DASHBOARD_REQUEST_MAX_MEGABYTES,
  dashboardRequestTooLarge,
} from '#api/constants/dashboard-requests'
import { DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { invalidBecause, unauthorized } from '#api/lib/dashboard/errors'
import type { DashboardError } from '#api/lib/dashboard/errors'
import type { DashboardHonoEnv } from '#api/types/types/dashboard'
import type { MiddlewareHandler } from 'hono'
import { bodyLimit } from 'hono/body-limit'

const heldTo = (
  megabytes: number,
  refusal: () => DashboardError = () => invalidBecause(dashboardRequestTooLarge(megabytes)),
): MiddlewareHandler<DashboardHonoEnv> =>
  bodyLimit({
    maxSize: megabytes * MIB,
    onError: () => {
      throw refusal()
    },
  })

const servicePostHeldTo = (bytes: number): MiddlewareHandler<DashboardHonoEnv> =>
  bodyLimit({
    maxSize: bytes,
    onError: (c) => {
      const outcome = DASHBOARD_PLATFORM_OUTCOMES.TOO_LARGE
      return c.json({ outcome }, DASHBOARD_PLATFORM_OUTCOME_STATUS[outcome])
    },
  })

export const strangerBody = heldTo(DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES)

export const refusedKeyBody = heldTo(DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES, unauthorized)

export const knownBody = heldTo(DASHBOARD_REQUEST_MAX_MEGABYTES)

export const platformBody = servicePostHeldTo(DASHBOARD_PLATFORM_MAX_BYTES)

export const billingBody = servicePostHeldTo(DASHBOARD_BILLING_MAX_BYTES)
