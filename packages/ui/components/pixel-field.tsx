import {
  PIXEL_EARLY_ATTRIBUTE,
  PIXEL_FIELD_CLASS,
  PIXEL_NEAR_SCREEN,
  PIXEL_PATTERNS,
  PIXEL_SEED,
} from '#ui/constants/pixel'
import { useStillMotion } from '#ui/hooks/use-still-motion'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { createPixelField } from '#ui/lib/pixel-field'
import { cn } from '#ui/lib/utils'
import type {
  PixelFieldHandle,
  PixelFieldProps,
  PixelSurface,
} from '#ui/types/interfaces/pixel'
import { useInView } from 'motion/react'
import { useEffect, useRef } from 'react'

export function PixelField({
  pattern = PIXEL_PATTERNS.STRIP,
  cell,
  gap,
  seed = PIXEL_SEED,
  alive = true,
  early = false,
  share,
  className,
  style,
}: PixelFieldProps) {
  const canvas = useRef<PixelSurface>(null)
  const field = useRef<PixelFieldHandle | null>(null)
  const seen = useInView(canvas)
  const near = useInView(canvas, PIXEL_NEAR_SCREEN) || early
  const still = useStillMotion()
  const playing = alive && seen && !still

  useEffect(() => {
    const surface = canvas.current
    if (!surface || !near) return

    const begun = surface.pixelEarly
    begun?.release()
    const next =
      begun?.field ??
      createPixelField(surface, {
        pattern,
        cell,
        gap,
        seed,
        staged: alive && !prefersStillMotion(),
        share: share?.get(),
      })
    field.current = next

    return () => {
      field.current = null
      if (!begun || !surface.isConnected) next?.dispose()
    }
  }, [pattern, cell, gap, seed, alive, share, near])

  useEffect(() => share?.watch((value) => field.current?.fill(value)), [share])

  useEffect(() => {
    if (still) field.current?.settle()
  }, [still, pattern, cell, gap, seed, alive, share, near])

  useEffect(() => {
    if (!playing) return
    return field.current?.play()
  }, [playing, pattern, cell, gap, seed, share, near])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      suppressHydrationWarning={early}
      {...(early
        ? { [PIXEL_EARLY_ATTRIBUTE]: JSON.stringify({ pattern, cell, gap, seed }) }
        : undefined)}
      style={style}
      className={cn(PIXEL_FIELD_CLASS, className)}
    />
  )
}
