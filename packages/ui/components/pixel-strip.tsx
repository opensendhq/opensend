import { PixelField } from '#ui/components/pixel-field'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '#ui/constants/pixel'
import { cn } from '#ui/lib/utils'
import type { PixelStripProps } from '#ui/types/interfaces/pixel'

export function PixelStrip({ className }: PixelStripProps) {
  return (
    <div aria-hidden className={cn('text-gray-a8 h-3.5', className)}>
      <PixelField pattern={PIXEL_PATTERNS.STRIP} cell={PIXEL_STRIP_CELL} />
    </div>
  )
}
