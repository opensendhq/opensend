import {
  PIXEL_PATTERNS,
  PIXEL_PROGRESS_CELL,
  PIXEL_PROGRESS_CLASS,
  PIXEL_PROGRESS_GROUND_CLASS,
} from '#ui/constants/pixel'
import type { PixelProgressProps } from '#ui/types/interfaces/pixel'
import { PixelField } from '#ui/components/pixel-field'
import { useEffect, useRef } from 'react'
import { cn } from '#ui/lib/utils'

export function PixelProgress({ share, className }: PixelProgressProps) {
  const ground = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fill = (value: number) => {
      if (ground.current) ground.current.style.transform = `scaleX(${value})`
    }
    fill(share.get())
    return share.watch(fill)
  }, [share])

  return (
    <div aria-hidden className={cn(PIXEL_PROGRESS_CLASS, className)}>
      <div
        ref={ground}
        className={PIXEL_PROGRESS_GROUND_CLASS}
        style={{ transform: `scaleX(${share.get()})` }}
      />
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
