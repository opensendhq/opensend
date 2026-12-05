import type { ErrorTypes } from '#api/types/interfaces/rest'

export const ERROR_TYPES: ErrorTypes = {
  INVALID_REQUEST_ERROR: 'invalid_request_error',
  AUTHENTICATION_ERROR: 'authentication_error',
  PERMISSION_ERROR: 'permission_error',
  NOT_FOUND_ERROR: 'not_found_error',
  CONFLICT_ERROR: 'conflict_error',
  VALIDATION_ERROR: 'validation_error',
  RATE_LIMIT_ERROR: 'rate_limit_error',
  API_ERROR: 'api_error',
}
