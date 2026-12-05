
import { rgb } from '#ui/components/dither-kit/palette'
import { AREA_VARIANTS, BLOOM_BLENDS, BLOOM_LEVELS, BAYER, BORDER_ALPHA, CELL, MAX_COLS, DITHER_PAINT_MAX_ROWS, MIN_MARK, OFF_TIER, PRESET } from '#ui/constants/dither-kit'
import type { BloomInput, BloomStyle, PaintOpts, PaletteSeed } from '#ui/types/types/dither-kit'

export function floorMark(anchor: number, value: number): number {
  if (value === anchor) return value
  return value < anchor ? Math.min(value, anchor - MIN_MARK) : Math.max(value, anchor + MIN_MARK)
}


export function paintColumn(
  octx: CanvasRenderingContext2D,
  x: number,
  top: number,
  floor: number,
  seed: PaletteSeed,
  { variant, intensity, dim, stacked, sparse = 0 }: PaintOpts,
) {
  const t = Math.round(top)
  const f = Math.round(floor)
  const depth = f - t
  if (depth <= 0) return
  const bias = (variant === AREA_VARIANTS.DOTTED ? 0.12 : 0) + (stacked ? 0.2 : 0) - sparse
  const off = OFF_TIER * (1 - sparse)
  for (let y = t; y < f; y++) {
    let density = (y - t) / depth
    if (stacked) density = 0.5 + 0.5 * density
    if (variant === AREA_VARIANTS.HATCHED && ((x + y) & 3) >= 2) continue
    const lit =
      variant === AREA_VARIANTS.SOLID || density > BAYER[y & 3][x & 3] - 0.1 * intensity - bias
    if (variant === AREA_VARIANTS.DOTTED && !lit) continue
    const k = (0.3 + density * 0.7) * (1 + 0.22 * intensity)
    const alpha = clamp01((lit ? k : k * off) * dim)
    octx.fillStyle = rgb(seed.fill, 1, alpha)
    octx.fillRect(x, y, 1, 1)
  }
  octx.fillStyle = rgb(seed.fill, 1, BORDER_ALPHA * dim)
  octx.fillRect(x, t, 1, 1)
  if (depth > 1) {
    octx.fillStyle = rgb(seed.fill, 1, BORDER_ALPHA * 0.5 * dim)
    octx.fillRect(x, t + 1, 1, 1)
  }
}

export function paintRow(
  octx: CanvasRenderingContext2D,
  y: number,
  base: number,
  edge: number,
  seed: PaletteSeed,
  { variant, intensity, dim, stacked, sparse = 0 }: PaintOpts,
) {
  const b = Math.round(base)
  const e = Math.round(edge)
  const span = e - b
  if (span <= 0) return
  const bias = (variant === AREA_VARIANTS.DOTTED ? 0.12 : 0) + (stacked ? 0.2 : 0) - sparse
  const off = OFF_TIER * (1 - sparse)
  for (let x = b; x < e; x++) {
    let density = 1 - (x - b) / span
    if (stacked) density = 0.5 + 0.5 * density
    if (variant === AREA_VARIANTS.HATCHED && ((x + y) & 3) >= 2) continue
    const lit =
      variant === AREA_VARIANTS.SOLID || density > BAYER[y & 3][x & 3] - 0.1 * intensity - bias
    if (variant === AREA_VARIANTS.DOTTED && !lit) continue
    const k = (0.3 + density * 0.7) * (1 + 0.22 * intensity)
    const alpha = clamp01((lit ? k : k * off) * dim)
    octx.fillStyle = rgb(seed.fill, 1, alpha)
    octx.fillRect(x, y, 1, 1)
  }
  octx.fillStyle = rgb(seed.fill, 1, BORDER_ALPHA * dim)
  octx.fillRect(e - 1, y, 1, 1)
  if (span > 1) {
    octx.fillStyle = rgb(seed.fill, 1, BORDER_ALPHA * 0.5 * dim)
    octx.fillRect(e - 2, y, 1, 1)
  }
}

export function resample(src: number[], cols: number): number[] {
  const out = Array.from({ length: cols }, () => 0)
  const last = Math.max(src.length - 1, 1)
  for (let c = 0; c < cols; c++) {
    const t = (c / Math.max(cols - 1, 1)) * last
    const i = Math.floor(t)
    const f = t - i
    const a = src[i] ?? 0
    const b = src[Math.min(i + 1, src.length - 1)] ?? a
    out[c] = a + (b - a) * f
  }
  return out
}

export function backingSize(width: number, height: number) {
  return {
    cols: Math.min(MAX_COLS, Math.max(8, Math.round(width / CELL))),
    rows: Math.min(DITHER_PAINT_MAX_ROWS, Math.max(8, Math.round(height / CELL))),
  }
}

export function bloomLayerStyle(input: BloomInput, active: boolean): BloomStyle | null {
  if (!active || input === BLOOM_LEVELS.OFF) return null
  const cfg = typeof input === 'string' ? PRESET[input] : input
  return {
    filter: `blur(${cfg.blur}px) brightness(${cfg.brightness}) saturate(${cfg.saturate ?? 1})`,
    opacity: cfg.opacity,
    mixBlendMode: cfg.blend ?? BLOOM_BLENDS.PLUS_LIGHTER,
    imageRendering: 'auto',
  }
}

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)
