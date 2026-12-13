import {
  PIXEL_GLYPH_ALPHAS,
  PIXEL_GLYPH_COLUMNS,
  PIXEL_GLYPH_LIVE_EVERY,
  PIXEL_GLYPH_ON,
  PIXEL_GLYPH_SPACE,
  PIXEL_GLYPH_WIDTHS,
  PIXEL_GLYPHS,
} from '#ui/constants/pixel'
import type { PixelGlyphCell } from '#ui/types/interfaces/pixel'

const widthOf = (character: string): number => PIXEL_GLYPH_WIDTHS[character] ?? PIXEL_GLYPH_COLUMNS

const startsOf = (characters: string[]): number[] => {
  const starts: number[] = []
  characters.forEach((character, place) => {
    const before = characters[place - 1] ?? character
    starts.push(place === 0 ? 0 : (starts[place - 1] ?? 0) + widthOf(before) + PIXEL_GLYPH_SPACE)
  })
  return starts
}

export const pixelGlyphColumns = (text: string): number => {
  const characters = Array.from(text)
  return Math.max(
    0,
    characters.reduce((total, character) => total + widthOf(character) + PIXEL_GLYPH_SPACE, 0) -
      PIXEL_GLYPH_SPACE,
  )
}

export const pixelGlyphCells = (text: string): PixelGlyphCell[] => {
  const characters = Array.from(text)
  const starts = startsOf(characters)

  return characters.flatMap((character, place) =>
    (PIXEL_GLYPHS[character] ?? []).flatMap((row, y) =>
      Array.from(row).flatMap((mark, column) => {
        if (mark !== PIXEL_GLYPH_ON) return []
        const x = (starts[place] ?? 0) + column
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
}
