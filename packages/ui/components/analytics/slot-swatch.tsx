import type { SlotSwatchProps } from '#ui/types/interfaces/analytics'
import { SWATCH_CELLS } from '#ui/constants/analytics'
import { ChartSurfaceContext } from '#ui/components/dither-kit/chart-surface-context'
import { paintColumn } from '#ui/components/dither-kit/dither-paint'
import { seedOfColor } from '#ui/components/dither-kit/palette'
import { CHART_SURFACES } from '#ui/constants/chart-surface'
import { use, useEffect, useMemo, useRef } from 'react'
import { CELL } from '#ui/constants/dither-kit'

export function SlotSwatch({ color, variant }: SlotSwatchProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const seed = useMemo(() => seedOfColor(color), [color])
  const plain = use(ChartSurfaceContext) === CHART_SURFACES.PLAIN

  useEffect(() => {
    const canvas = canvasRef.current
    const c = canvas?.getContext('2d')
    if (!(canvas && c)) return
    canvas.width = SWATCH_CELLS
    canvas.height = SWATCH_CELLS
    c.clearRect(0, 0, SWATCH_CELLS, SWATCH_CELLS)
    for (let x = 0; x < SWATCH_CELLS; x++) {
      paintColumn(c, x, 0, SWATCH_CELLS, seed, {
        variant,
        intensity: 0,
        dim: 1,
        stacked: true,
      })
    }
  }, [seed, variant, plain])

  if (plain) {
    return (
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-[3px]"
        style={{ backgroundColor: color }}
      />
    )
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="shrink-0 rounded-[2px]"
      style={{
        width: SWATCH_CELLS * CELL,
        height: SWATCH_CELLS * CELL,
        imageRendering: 'pixelated',
      }}
    />
  )
}
