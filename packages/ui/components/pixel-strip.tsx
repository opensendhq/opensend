import { PixelField } from '#ui/components/pixel-field'
import {
  PIXEL_PATTERNS,
  PIXEL_STRIP_CELL,
  PIXEL_STRIP_CLASS,
  PIXEL_STRIP_WIDE_CLASS,
} from '#ui/constants/pixel'
import { cn } from '#ui/lib/utils'
import type { PixelStripProps } from '#ui/types/interfaces/pixel'

export function PixelStrip({ wide = false, className }: PixelStripProps) {
  const field = <PixelField pattern={PIXEL_PATTERNS.STRIP} cell={PIXEL_STRIP_CELL} />

  if (!wide) {
    return (
      <div aria-hidden className={cn(PIXEL_STRIP_CLASS, className)}>
        {field}
      </div>
    )
  }

  return (
    <div aria-hidden className={cn('relative h-7', className)}>
      <div className={PIXEL_STRIP_WIDE_CLASS}>{field}</div>
    </div>
  )
}
