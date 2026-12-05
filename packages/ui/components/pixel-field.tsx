import {
  PIXEL_CELL,
  PIXEL_FIELD_CLASS,
  PIXEL_GAP,
  PIXEL_PATTERNS,
  PIXEL_SEED,
} from '#ui/constants/pixel'
import { useStillMotion } from '#ui/hooks/use-still-motion'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { createPixelField } from '#ui/lib/pixel-field'
import { cn } from '#ui/lib/utils'
import type { PixelFieldHandle, PixelFieldProps } from '#ui/types/interfaces/pixel'
import { useInView } from 'motion/react'
import { useEffect, useRef } from 'react'

export function PixelField({
  pattern = PIXEL_PATTERNS.STRIP,
  cell = PIXEL_CELL,
  gap = PIXEL_GAP,
  seed = PIXEL_SEED,
  alive = false,
  className,
  style,
}: PixelFieldProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const field = useRef<PixelFieldHandle | null>(null)
  const seen = useInView(canvas)
  const still = useStillMotion()
  const playing = alive && seen && !still

  useEffect(() => {
    const surface = canvas.current
    if (!surface) return

    const next = createPixelField(surface, {
      pattern,
      cell,
      gap,
      seed,
      staged: alive && !prefersStillMotion(),
    })
    field.current = next

    return () => {
      next?.dispose()
      field.current = null
    }
  }, [pattern, cell, gap, seed, alive])

  useEffect(() => {
    if (still) field.current?.settle()
  }, [still, pattern, cell, gap, seed, alive])

  useEffect(() => {
    if (!playing) return
    return field.current?.play()
  }, [playing, pattern, cell, gap, seed])

  return (
    <canvas ref={canvas} aria-hidden style={style} className={cn(PIXEL_FIELD_CLASS, className)} />
  )
}
