import type { LabelGradientId } from '#api/types/types/labels'
import { LABEL_GRADIENT_PREFIX, LABEL_GRADIENTS, LABEL_HEX_PATTERN } from '#api/constants/labels'

export const labelGradientOf = (value?: string | null) => {
  const trimmed = value?.trim().toLowerCase()
  if (!trimmed?.startsWith(LABEL_GRADIENT_PREFIX)) return undefined
  const id = trimmed.slice(LABEL_GRADIENT_PREFIX.length)
  return Object.hasOwn(LABEL_GRADIENTS, id)
    ? { id: id as LabelGradientId, ...LABEL_GRADIENTS[id as LabelGradientId] }
    : undefined
}

export const labelHexOf = (value?: string | null): string | undefined => {
  const trimmed = value?.trim()
  if (!trimmed || !LABEL_HEX_PATTERN.test(trimmed)) return undefined
  const digits = trimmed.slice(1).toUpperCase()
  const full = digits.length <= 4 ? [...digits].map((digit) => digit + digit).join('') : digits
  return `#${full.slice(0, 6)}`
}
