import type { ColorInput, DitherColor, PaletteRgb, PaletteSeed } from '#ui/types/types/dither-kit'
import { PALETTE, HEX_HASH_PREFIX, PALETTE_HEX_DIGITS } from '#ui/constants/dither-kit'

export const rgb = ([r, g, b]: PaletteRgb, k = 1, a = 1) =>
  `rgba(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)},${a})`

const byte = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v))

export function parseHex(input: string): PaletteRgb | null {
  const hex = input.trim().replace(HEX_HASH_PREFIX, '')
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex
  if (!PALETTE_HEX_DIGITS.test(full)) return null
  const n = Number.parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function chroma(color: PaletteRgb, k: number): PaletteRgb {
  const [r, g, b] = color
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return [byte(luma + (r - luma) * k), byte(luma + (g - luma) * k), byte(luma + (b - luma) * k)]
}

export const seedFromRgb = (fill: PaletteRgb): PaletteSeed => ({
  fill,
  line: chroma(fill, 1.35),
  star: chroma(fill, 1.7),
})

export const seedOfColor = (color: ColorInput): PaletteSeed => {
  if (typeof color !== 'string') return color
  if (isDitherColor(color)) return PALETTE[color]
  const parsed = parseHex(color)
  return parsed ? seedFromRgb(parsed) : PALETTE.grey
}

export const isDitherColor = (value: unknown): value is DitherColor =>
  typeof value === 'string' && value in PALETTE
