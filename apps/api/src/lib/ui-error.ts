import type { UiErrorCause } from '#api/types/interfaces/ui-error'

export const isUiErrorCause = (value: unknown): value is UiErrorCause =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as UiErrorCause).messageKey === 'string'
