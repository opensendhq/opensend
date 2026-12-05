import { LABEL_GRADIENT_ANGLE } from '#ui/constants/labels'
import { labelGradientOf, labelHexOf as labelHex } from '@repo/api/labels'

export const labelPaint = (value?: string | null): string | undefined => {
  const gradient = labelGradientOf(value)
  if (gradient) return `linear-gradient(${LABEL_GRADIENT_ANGLE}, ${gradient.from}, ${gradient.to})`
  return labelHex(value)
}
