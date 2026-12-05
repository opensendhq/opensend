export interface ErrorTypes {
  INVALID_REQUEST_ERROR: 'invalid_request_error'
  AUTHENTICATION_ERROR: 'authentication_error'
  PERMISSION_ERROR: 'permission_error'
  NOT_FOUND_ERROR: 'not_found_error'
  CONFLICT_ERROR: 'conflict_error'
  VALIDATION_ERROR: 'validation_error'
  RATE_LIMIT_ERROR: 'rate_limit_error'
  API_ERROR: 'api_error'
}

export const ERROR_TYPES: ErrorTypes = {
    INVALID_REQUEST_ERROR: 'invalid_request_error',
    AUTHENTICATION_ERROR: 'authentication_error',
    PERMISSION_ERROR: 'permission_error',
    NOT_FOUND_ERROR: 'not_found_error',
    CONFLICT_ERROR: 'conflict_error',
    VALIDATION_ERROR: 'validation_error',
    RATE_LIMIT_ERROR: 'rate_limit_error',
    API_ERROR: 'api_error'
}

export const ERROR_TYPE_BY_STATUS: Record<number, string> = {
    401: ERROR_TYPES.AUTHENTICATION_ERROR,
    403: ERROR_TYPES.PERMISSION_ERROR,
    404: ERROR_TYPES.NOT_FOUND_ERROR,
    409: ERROR_TYPES.CONFLICT_ERROR,
    422: ERROR_TYPES.VALIDATION_ERROR,
    429: ERROR_TYPES.RATE_LIMIT_ERROR
}

export interface ErrorCodes {
    INSUFFICIENT_SCOPE: string
    CONSOLE_ONLY: string
    UNRECOGNISED_RESPONSE: string
}

export const ERROR_CODES: ErrorCodes = {
    INSUFFICIENT_SCOPE: 'insufficient_scope',
    CONSOLE_ONLY: 'console_only',
    UNRECOGNISED_RESPONSE: 'unrecognised_response'
}

export interface ErrorNames {
    API: string
    NETWORK: string
    TIMEOUT: string
    ABORT: string
}

export const ERROR_NAMES: ErrorNames = {
    API: 'NextmailApiError',
    NETWORK: 'NextmailNetworkError',
    TIMEOUT: 'TimeoutError',
    ABORT: 'AbortError'
}