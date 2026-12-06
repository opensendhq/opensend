import type { AdminErrorCodes } from '#api/types/interfaces/admin-contract'

export type AdminErrorCode = AdminErrorCodes[keyof AdminErrorCodes]
