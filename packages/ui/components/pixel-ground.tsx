import { PixelField } from '#ui/components/pixel-field'
import { PIXEL_GROUND_CLASS, PIXEL_PATTERNS } from '#ui/constants/pixel'
import { cn } from '#ui/lib/utils'
import type { PixelGroundProps } from '#ui/types/interfaces/pixel'

export function PixelGround({ className }: PixelGroundProps) {
  return (
    <div aria-hidden className={cn(PIXEL_GROUND_CLASS, className)}>
      <PixelField pattern={PIXEL_PATTERNS.HERO} early />
    </div>
  )
}
