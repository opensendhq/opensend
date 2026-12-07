import { DASHBOARD_AUTH_MESSAGES } from '#api/constants/dashboard-auth'
import type { DashboardAuthRefusalBody } from '#api/types/interfaces/dashboard-two-factor'
import type { DashboardAuthRefusal } from '#api/types/types/dashboard-sets'
import { APIError } from 'better-auth/api'

export const authRefusalBody = (code: DashboardAuthRefusal): DashboardAuthRefusalBody => ({
  code,
  message: DASHBOARD_AUTH_MESSAGES[code] ?? code,
})

export const authRefusal = (
  status: ConstructorParameters<typeof APIError>[0],
  code: DashboardAuthRefusal,
): APIError => new APIError(status, authRefusalBody(code))
