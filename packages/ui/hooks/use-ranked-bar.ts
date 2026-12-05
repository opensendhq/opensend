import { useEffect, useMemo, useRef } from 'react'
import { seedOfColor } from '#ui/components/dither-kit/palette'
import { useChartDimensions } from '#ui/hooks/use-chart-dimensions'
import { paintRow } from '#ui/components/dither-kit/dither-paint'
import { MIN_COLS, MIN_FRACTION, RADIUS, CELL } from '#ui/constants/dither-kit'
import type { UseRankedBarOptions } from '#ui/types/interfaces/dither-kit'
import { densityOf } from '#ui/lib/ranked-bars'

export function useRankedBar({ row, fraction, barPx, variant, active }: UseRankedBarOptions) {
  const { ref, size } = useChartDimensions<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const seed = useMemo(() => seedOfColor(row.color), [row.color])

  const sparse = 1 - densityOf(row.density)

  const cellRows = Math.max(1, Math.round(barPx / CELL))
  const cols =
    fraction > 0
      ? Math.max(MIN_COLS, Math.round((Math.max(fraction, MIN_FRACTION) * size.width) / CELL))
      : 0
  const width = cols * CELL
  const radius = Math.min(RADIUS, Math.round(width / 2))

  useEffect(() => {
    const canvas = canvasRef.current
    const c = canvas?.getContext('2d')
    if (!(canvas && c) || cols <= 0) return
    canvas.width = cols
    canvas.height = cellRows
    c.clearRect(0, 0, cols, cellRows)
    for (let y = 0; y < cellRows; y++) {
      paintRow(c, y, 0, cols, seed, {
        variant,
        intensity: active ? 1 : 0,
        dim: 1,
        stacked: false,
        sparse,
      })
    }
  }, [cols, cellRows, seed, variant, active, sparse])

  return { ref, canvasRef, cols, width, radius }
}
