import { OPENSEND_ERROR_NAME } from '#opensend/constants/client'
import type { OpenSendErrorDetail } from '#opensend/types/interfaces/client'

export class OpenSendError extends Error {
  readonly status: number | null
  readonly code: string
  readonly type: string | null
  readonly requestId: string | null

  constructor(message: string, detail: OpenSendErrorDetail) {
    super(message)
    this.name = OPENSEND_ERROR_NAME
    this.status = detail.status
    this.code = detail.code
    this.type = detail.type
    this.requestId = detail.requestId
  }
}
