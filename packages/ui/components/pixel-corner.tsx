import {
  PIXEL_CORNER_CELL,
  PIXEL_CORNER_CELLS,
  PIXEL_CORNER_PITCH,
  PIXEL_CORNER_TURN_MS,
  PIXEL_CORNER_VIEW,
} from '#ui/constants/pixel'
import type { PixelCornerProps } from '#ui/types/interfaces/pixel'
import { cn } from '#ui/lib/utils'

export function PixelCorner({ flipped = false, className }: PixelCornerProps) {
  return (
    <svg
      aria-hidden
      viewBox={PIXEL_CORNER_VIEW}
      fill="currentColor"
      className={cn(
        'pointer-events-none size-10 [content-visibility:auto]',
        flipped && '-scale-x-100',
        className,
      )}
    >
      {PIXEL_CORNER_CELLS.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * PIXEL_CORNER_PITCH}
          y={cell.y * PIXEL_CORNER_PITCH}
          width={PIXEL_CORNER_CELL}
          height={PIXEL_CORNER_CELL}
          opacity={cell.alpha}
          style={{ animationDelay: `${(cell.x + cell.y) * PIXEL_CORNER_TURN_MS}ms` }}
          className="pixel-corner-cell"
        />
      ))}
    </svg>
  )
}
