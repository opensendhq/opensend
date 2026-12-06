import type { AdminAccess, AdminErrorCodes } from '#api/types/interfaces/admin-contract'

export const ADMIN_ACCESS: AdminAccess = {
  MARK_HEADER: 'X-Admin-Access',
  PASSED_VALUE: 'passed',
  REFUSED_VALUE: 'refused',
  REQUESTED_WITH_HEADER: 'X-Requested-With',
  REQUESTED_WITH_VALUE: 'XMLHttpRequest',
  RETURN_PARAM: 'to',
  SIGN_IN_STATUS: 401,
}

export const ADMIN_ERROR_CODES: AdminErrorCodes = {
  ADMIN_ACCESS_REQUIRED: 'ADMIN_ACCESS_REQUIRED',
  ADMIN_ACCESS_UNAVAILABLE: 'ADMIN_ACCESS_UNAVAILABLE',
  ADMIN_UNAVAILABLE: 'admin_unavailable',
  ADMIN_ORIGIN_REFUSED: 'admin_origin_refused',
  ADMIN_NOT_FOUND: 'admin_not_found',
  ADMIN_SIGNED_OUT: 'admin_signed_out',
  ADMIN_SIGN_IN_OFF: 'admin_sign_in_off',
  ADMIN_BAD_REQUEST: 'admin_bad_request',
  ADMIN_TOO_MANY_ATTEMPTS: 'admin_too_many_attempts',
  ADMIN_CODE_REFUSED: 'admin_code_refused',
  ADMIN_MAIL_OFF: 'admin_mail_off',
  ADMIN_MAIL_FAILED: 'admin_mail_failed',
  ADMIN_FAILED: 'admin_failed',
}
