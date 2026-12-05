import type { ERROR_TYPES } from '@/data/constants/Errors'

export type ErrorType = (typeof ERROR_TYPES)[keyof typeof ERROR_TYPES]