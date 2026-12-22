import { PixelField } from '#ui/components/pixel-field'
import {
  PIXEL_PATTERNS,
  PIXEL_PROGRESS_CELL,
  PIXEL_PROGRESS_CLASS,
  PIXEL_PROGRESS_GROUND_CLASS,
} from '#ui/constants/pixel'
import { cn } from '#ui/lib/utils'
import type { PixelProgressProps } from '#ui/types/interfaces/pixel'
import { motion } from 'motion/react'

export function PixelProgress({ share, className }: PixelProgressProps) {
  return (
    <div aria-hidden className={cn(PIXEL_PROGRESS_CLASS, className)}>
      <motion.div className={PIXEL_PROGRESS_GROUND_CLASS} style={{ scaleX: share }} />
      <PixelField
        pattern={PIXEL_PATTERNS.PROGRESS}
        cell={PIXEL_PROGRESS_CELL}
        alive={false}
        share={share}
        className="relative"
      />
    </div>
  )
}
