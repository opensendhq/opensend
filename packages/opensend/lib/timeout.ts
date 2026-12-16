import {
  OPENSEND_ERROR_CODES,
  OPENSEND_INVALID_TIMEOUT,
  OPENSEND_TIMEOUT_MAX,
} from '#opensend/constants/client'
import { OpenSendError } from '#opensend/lib/errors'

export const checkedTimeout = (value: number): number => {
  if (!Number.isInteger(value) || value < 1 || value > OPENSEND_TIMEOUT_MAX) {
    throw new OpenSendError(OPENSEND_INVALID_TIMEOUT, {
      status: null,
      code: OPENSEND_ERROR_CODES.INVALID_OPTION,
      type: null,
      requestId: null,
    })
  }
  return value
}
