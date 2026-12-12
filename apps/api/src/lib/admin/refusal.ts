import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { ADMIN_REFUSAL_NAME } from '#api/constants/admin-data'
import type { AdminErrorCode } from '#api/types/types/admin-contract'

export class AdminRefusal extends Error {
  code: AdminErrorCode
  field: string

  constructor(code: AdminErrorCode, field: string = '') {
    super(code)
    this.name = ADMIN_REFUSAL_NAME
    this.code = code
    this.field = field
  }
}

export const adminBadInput = (field: string): AdminRefusal =>
  new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST, field)

export const adminMissing = (): AdminRefusal => new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_MISSING)
