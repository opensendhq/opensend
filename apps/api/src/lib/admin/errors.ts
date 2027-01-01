import { ADMIN_ERROR_DETAILS } from '#api/constants/admin'
import { DASHBOARD_REQUEST_ID_SHAPE } from '#api/constants/dashboard'
import { DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { adminNewId } from '#api/lib/admin/new-id'
import type { AdminErrorBody } from '#api/types/interfaces/admin-contract'
import type { AdminErrorCode } from '#api/types/types/admin-contract'

export const adminErrorBody = (
  code: AdminErrorCode,
  requestId: string,
  field: string = '',
): AdminErrorBody => {
  const { type, message, messageKey } = ADMIN_ERROR_DETAILS[code]
  return { error: { type, code, message, messageKey, requestId, ...(field ? { field } : {}) } }
}

export const adminErrorStatus = (code: AdminErrorCode): number => ADMIN_ERROR_DETAILS[code].status

export const adminRequestId = (given: string | undefined): string => {
  return given && DASHBOARD_REQUEST_ID_SHAPE.test(given)
    ? given
    : adminNewId(DASHBOARD_ID_PREFIXES.REQUEST)
}
