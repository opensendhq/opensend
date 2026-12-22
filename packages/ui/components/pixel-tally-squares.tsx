import { PIXEL_TALLY_LINES, PIXEL_TALLY_SQUARES_CLASS } from '#ui/constants/pixel'
import type { PixelTallySquaresProps } from '#ui/types/interfaces/pixel'
import { pixelTallyPath, pixelTallySpan } from '#ui/lib/pixel-tally'
import type { CSSProperties } from 'react'
import { cn } from '#ui/lib/utils'

export function PixelTallySquares({
  count,
  total = count,
  lines = PIXEL_TALLY_LINES,
  className,
}: PixelTallySquaresProps) {
  if (total < 1) return null

  const width = pixelTallySpan(Math.ceil(total / lines))
  const height = pixelTallySpan(Math.min(lines, total))

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      style={{ '--tally-width': `${width}px` } as CSSProperties}
      className={cn(PIXEL_TALLY_SQUARES_CLASS, className)}
    >
      {total > count ? (
        <path d={pixelTallyPath(count, total, lines)} className="fill-gray-a4" />
      ) : null}
      <path d={pixelTallyPath(0, count, lines)} className="fill-foreground" />
    </svg>
  )
}
