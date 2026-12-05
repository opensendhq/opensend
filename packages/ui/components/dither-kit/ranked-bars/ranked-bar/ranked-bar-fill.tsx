import { ChartSurfaceContext } from '#ui/components/dither-kit/chart-surface-context'
import { CHART_SURFACES } from '#ui/constants/chart-surface'
import { cn } from '#ui/lib/utils'
import { GROW_MS, STAGGER_MS } from '#ui/constants/dither-kit'
import type { RankedBarFillProps } from '#ui/types/interfaces/dither-kit'
import { use } from 'react'

export function RankedBarFill({
  canvasRef,
  width,
  barPx,
  radius,
  index,
  grown,
  animate,
  dimmed,
  color,
}: RankedBarFillProps) {
  const plain = use(ChartSurfaceContext) === CHART_SURFACES.PLAIN

  return (
    <div
      className={cn(
        'relative overflow-hidden',
        animate && 'transition-[width] motion-reduce:transition-none',
      )}
      style={{
        width: grown ? width : 0,
        height: barPx,
        borderTopRightRadius: radius,
        borderBottomRightRadius: radius,
        borderTopLeftRadius: plain ? radius : undefined,
        borderBottomLeftRadius: plain ? radius : undefined,
        transitionDuration: `${GROW_MS}ms`,
        transitionDelay: `${index * STAGGER_MS}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {plain ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-hover"
          style={{ backgroundColor: color, opacity: dimmed ? 0.5 : 1 }}
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute left-0 top-0 transition-hover"
          style={{
            width,
            height: barPx,
            imageRendering: 'pixelated',
            opacity: dimmed ? 0.5 : 1,
          }}
        />
      )}
    </div>
  )
}
