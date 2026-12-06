import type { AdminErrorCode } from '#api/types/types/admin-contract'

export interface AdminAccess {
  MARK_HEADER: string
  PASSED_VALUE: string
  REFUSED_VALUE: string
  REQUESTED_WITH_HEADER: string
  REQUESTED_WITH_VALUE: string
  RETURN_PARAM: string
  SIGN_IN_STATUS: number
}

export interface AdminErrorCodes {
  ADMIN_ACCESS_REQUIRED: 'ADMIN_ACCESS_REQUIRED'
  ADMIN_ACCESS_UNAVAILABLE: 'ADMIN_ACCESS_UNAVAILABLE'
  ADMIN_UNAVAILABLE: 'admin_unavailable'
  ADMIN_ORIGIN_REFUSED: 'admin_origin_refused'
  ADMIN_NOT_FOUND: 'admin_not_found'
  ADMIN_SIGNED_OUT: 'admin_signed_out'
  ADMIN_SIGN_IN_OFF: 'admin_sign_in_off'
  ADMIN_BAD_REQUEST: 'admin_bad_request'
  ADMIN_TOO_MANY_ATTEMPTS: 'admin_too_many_attempts'
  ADMIN_CODE_REFUSED: 'admin_code_refused'
  ADMIN_MAIL_OFF: 'admin_mail_off'
  ADMIN_MAIL_FAILED: 'admin_mail_failed'
  ADMIN_FAILED: 'admin_failed'
}

export interface AdminErrorBody {
  error: {
    type: string
    code: AdminErrorCode
    message: string
    messageKey: string
    requestId: string
  }
}

export interface AdminSessionBody {
  email: string
  name: string
}

export interface AdminSignInOptions {
  signIn: boolean
  devCodes: boolean
}

export interface AdminDoneBody {
  success: boolean
}

export interface AdminDevCodeBody {
  code: string | null
}

export interface AdminHealthBody {
  status: string
}
