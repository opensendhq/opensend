import { ADMIN_ERROR_DETAILS } from '#api/constants/admin'
import {
  DASHBOARD_ID_LENGTH,
  DASHBOARD_REQUEST_ID_SHAPE,
  DASHBOARD_UUID_DASH,
} from '#api/constants/dashboard'
import { DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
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
  if (given && DASHBOARD_REQUEST_ID_SHAPE.test(given)) return given
  return `${DASHBOARD_ID_PREFIXES.REQUEST}_${crypto
    .randomUUID()
    .replace(DASHBOARD_UUID_DASH, '')
    .slice(0, DASHBOARD_ID_LENGTH)}`
}
