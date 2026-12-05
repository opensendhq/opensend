import type { ERROR_TYPES } from '#api/constants/rest'

export type ErrorType = (typeof ERROR_TYPES)[keyof typeof ERROR_TYPES]
