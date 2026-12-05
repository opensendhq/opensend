import { PlainAreas } from '#ui/components/dither-kit/plain-canvas/plain-areas'
import { PlainBars } from '#ui/components/dither-kit/plain-canvas/plain-bars'
import { CHART_TYPES } from '#ui/constants/dither-kit'
import { useChart } from '#ui/hooks/use-chart'

export function PlainCanvas() {
  const ctx = useChart()
  const { width, height } = ctx.plot

  if (!ctx.ready || width <= 0 || height <= 0) return null

  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      className="pointer-events-none absolute overflow-visible"
      style={{ left: ctx.margins.left, top: ctx.margins.top }}
    >
      {ctx.chartType === CHART_TYPES.BAR ? <PlainBars /> : <PlainAreas />}
    </svg>
  )
}
