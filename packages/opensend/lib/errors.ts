import { OPENSEND_ERROR_NAME } from '#opensend/constants/client'
import type { OpenSendErrorCause, OpenSendErrorDetail } from '#opensend/types/interfaces/client'

export class OpenSendError extends Error {
  readonly status: number | null
  readonly code: string
  readonly type: string | null
  readonly requestId: string | null
  readonly retryAfter: number | null

  constructor(message: string, detail: OpenSendErrorDetail, options?: OpenSendErrorCause) {
    super(message, options)
    this.name = OPENSEND_ERROR_NAME
    this.status = detail.status
    this.code = detail.code
    this.type = detail.type
    this.requestId = detail.requestId
    this.retryAfter = detail.retryAfter ?? null
  }
}
