import {
  PIXEL_GLYPH_ALPHAS,
  PIXEL_GLYPH_COLUMNS,
  PIXEL_GLYPH_LIVE_EVERY,
  PIXEL_GLYPH_ON,
  PIXEL_GLYPH_SPACE,
  PIXEL_GLYPHS,
} from '#ui/constants/pixel'
import type { PixelGlyphCell } from '#ui/types/interfaces/pixel'

export const pixelGlyphColumns = (text: string): number =>
  Math.max(0, Array.from(text).length * (PIXEL_GLYPH_COLUMNS + PIXEL_GLYPH_SPACE) - PIXEL_GLYPH_SPACE)

export const pixelGlyphCells = (text: string): PixelGlyphCell[] =>
  Array.from(text).flatMap((character, place) =>
    (PIXEL_GLYPHS[character] ?? []).flatMap((row, y) =>
      Array.from(row).flatMap((mark, column) => {
        if (mark !== PIXEL_GLYPH_ON) return []
        const x = place * (PIXEL_GLYPH_COLUMNS + PIXEL_GLYPH_SPACE) + column
        const seed = x * 7 + y * 13 + place * 3
        return [
          {
            x,
            y,
            alpha: PIXEL_GLYPH_ALPHAS[seed % PIXEL_GLYPH_ALPHAS.length] ?? 1,
            live: seed % PIXEL_GLYPH_LIVE_EVERY === 0,
          },
        ]
      }),
    ),
  )
