import {
  PIXEL_GLYPH_BLINK_SPREAD_MS,
  PIXEL_GLYPH_CELL,
  PIXEL_GLYPH_HEIGHT,
  PIXEL_GLYPH_PITCH,
} from '#ui/constants/pixel'
import { pixelGlyphCells, pixelGlyphColumns } from '#ui/lib/pixel-glyphs'
import { cn } from '#ui/lib/utils'
import type { PixelGlyphsProps } from '#ui/types/interfaces/pixel'

export function PixelGlyphs({ text, label, live = false, className }: PixelGlyphsProps) {
  const width = pixelGlyphColumns(text) * PIXEL_GLYPH_PITCH

  return (
    <svg
      viewBox={`0 0 ${width} ${PIXEL_GLYPH_HEIGHT}`}
      fill="currentColor"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('h-20 w-auto shrink-0', className)}
    >
      {pixelGlyphCells(text).map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * PIXEL_GLYPH_PITCH}
          y={cell.y * PIXEL_GLYPH_PITCH}
          width={PIXEL_GLYPH_CELL}
          height={PIXEL_GLYPH_CELL}
          opacity={cell.alpha}
          className={live && cell.live ? 'pixel-glyph-live' : undefined}
          style={
            live && cell.live
              ? { animationDelay: `${(cell.x * 137 + cell.y * 71) % PIXEL_GLYPH_BLINK_SPREAD_MS}ms` }
              : undefined
          }
        />
      ))}
    </svg>
  )
}
