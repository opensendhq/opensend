
import type { ChartInk, ChartSlot, HexColor, Oklch, ChartInkRgb, ChartInkSurface } from '#ui/types/types/lib'
import type { ChartSeriesInkInput } from '#ui/types/interfaces/chart-surface'
import {
  CATEGORICAL_SLOTS,
  CHART_INK_SURFACES,
  CHROMA_MIN,
  FALLBACK_RGB,
  HUE_STEP,
  IN_GAMUT,
  LEVEL_ORDER,
  ORDERED_RANGE,
  ORDERED_STEPS,
  OTHER_HEX,
  OTHER_VARIANT,
  TEXTURES,
  WINDOW,
  HEX_SIX_DIGITS,
  CSS_COLOR_ARGUMENT_SEPARATOR,
} from '#ui/constants/lib'

const clamp = (value: number, low: number, high: number) =>
  value < low ? low : value > high ? high : value

const linearOf = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4

const gammaOf = (channel: number) =>
  channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055

export const linearRgb = ([r, g, b]: ChartInkRgb): [number, number, number] => [
  linearOf(r / 255),
  linearOf(g / 255),
  linearOf(b / 255),
]

export function toOklch(color: ChartInkRgb): Oklch {
  const [r, g, b] = linearRgb(color)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const h = (Math.atan2(bb, a) * 180) / Math.PI
  return { L, C: Math.hypot(a, bb), h: h < 0 ? h + 360 : h }
}

function oklchToLinear({ L, C, h }: Oklch): [number, number, number] {
  const rad = (h * Math.PI) / 180
  const a = C * Math.cos(rad)
  const b = C * Math.sin(rad)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const fits = (linear: readonly number[]) =>
  linear.every((channel) => channel >= -IN_GAMUT && channel <= 1 + IN_GAMUT)

export function oklchToRgb(target: Oklch): ChartInkRgb {
  let linear = oklchToLinear(target)
  if (!fits(linear)) {
    let low = 0
    let high = target.C
    for (let step = 0; step < 16; step++) {
      const mid = (low + high) / 2
      if (fits(oklchToLinear({ ...target, C: mid }))) low = mid
      else high = mid
    }
    linear = oklchToLinear({ ...target, C: low })
  }
  return [
    clamp(Math.round(gammaOf(clamp(linear[0], 0, 1)) * 255), 0, 255),
    clamp(Math.round(gammaOf(clamp(linear[1], 0, 1)) * 255), 0, 255),
    clamp(Math.round(gammaOf(clamp(linear[2], 0, 1)) * 255), 0, 255),
  ]
}

export const toHex = ([r, g, b]: ChartInkRgb): HexColor =>
  `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`

const hexAt = (base: Oklch, L: number, hueOffset = 0): HexColor =>
  toHex(oklchToRgb({ L, C: base.C, h: (base.h + hueOffset + 360) % 360 }))

export function parseCssColor(input: string): ChartInkRgb | null {
  const value = input.trim().toLowerCase()
  if (!value) return null

  if (value.startsWith('#')) {
    const hex = value.slice(1)
    const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex
    if (!HEX_SIX_DIGITS.test(full)) return null
    const n = Number.parseInt(full, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }

  const open = value.indexOf('(')
  if (open < 0 || !value.endsWith(')')) return null
  const fn = value.slice(0, open)
  const parts = value
    .slice(open + 1, -1)
    .split('/')[0]
    .split(CSS_COLOR_ARGUMENT_SEPARATOR)
    .filter(Boolean)

  const num = (index: number, scale = 1) => {
    const raw = parts[index]
    if (raw === undefined) return Number.NaN
    return raw.endsWith('%') ? (Number.parseFloat(raw) / 100) * scale : Number.parseFloat(raw)
  }

  if (fn === 'rgb' || fn === 'rgba') {
    const channels: ChartInkRgb = [num(0, 255), num(1, 255), num(2, 255)]
    if (channels.some(Number.isNaN)) return null
    return [
      clamp(Math.round(channels[0]), 0, 255),
      clamp(Math.round(channels[1]), 0, 255),
      clamp(Math.round(channels[2]), 0, 255),
    ]
  }

  if (fn === 'color') {
    if (parts[0] !== 'srgb') return null
    const channels = [num(1), num(2), num(3)]
    if (channels.some(Number.isNaN)) return null
    return [
      clamp(Math.round(channels[0] * 255), 0, 255),
      clamp(Math.round(channels[1] * 255), 0, 255),
      clamp(Math.round(channels[2] * 255), 0, 255),
    ]
  }

  if (fn === 'oklab' || fn === 'oklch') {
    const L = num(0)
    const second = num(1)
    const third = num(2)
    if ([L, second, third].some(Number.isNaN)) return null
    if (fn === 'oklch') return oklchToRgb({ L, C: second, h: third })
    const h = (Math.atan2(third, second) * 180) / Math.PI
    return oklchToRgb({ L, C: Math.hypot(second, third), h: h < 0 ? h + 360 : h })
  }

  return null
}

function tokenOf(accent: string, surface: ChartInkSurface): number {
  const source = `${accent}|${surface}`
  let hash = 0x811c9dc5
  for (let i = 0; i < source.length; i++) {
    hash ^= source.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export function deriveChartInk(accent: string, surface: ChartInkSurface): ChartInk {
  const parsed = parseCssColor(accent) ?? FALLBACK_RGB
  const normalised = toHex(parsed)
  const seed = toOklch(parsed)
  const dark = surface === CHART_INK_SURFACES.DARK
  const [low, high] = WINDOW[surface]

  const series = hexAt(seed, dark ? Math.max(seed.L, 0.62) : Math.min(seed.L, high))

  const [palest, deepest] = ORDERED_RANGE[surface]
  const ordered: HexColor[] = []
  for (let step = 0; step < ORDERED_STEPS; step++) {
    ordered.push(hexAt(seed, palest + ((deepest - palest) * step) / (ORDERED_STEPS - 1)))
  }

  const chromatic = seed.C >= CHROMA_MIN
  const near = dark ? low : high
  const far = dark ? high : low

  const categorical: ChartSlot[] = []
  for (let slot = 0; slot < CATEGORICAL_SLOTS; slot++) {
    const level = LEVEL_ORDER[slot]
    categorical.push({
      color: hexAt(
        seed,
        near + ((far - near) * level) / (CATEGORICAL_SLOTS - 1),
        chromatic ? slot * HUE_STEP : 0,
      ),
      variant: TEXTURES[level],
    })
  }

  return {
    surface,
    accent: normalised,
    chromatic,
    token: tokenOf(normalised, surface),
    series,
    ordered,
    categorical,
    other: { color: OTHER_HEX, variant: OTHER_VARIANT },
  }
}

export function slotInk(ink: ChartInk, slot: number | null): ChartSlot {
  if (slot === null || !Number.isInteger(slot) || slot < 0 || slot >= ink.categorical.length) {
    return ink.other
  }
  return ink.categorical[slot]
}

export function seriesInk(ink: ChartInk, series: ChartSeriesInkInput): ChartSlot {
  const slot = slotInk(ink, series.slot)
  return series.color ? { color: series.color, variant: slot.variant } : slot
}

export function orderedInk(ink: ChartInk, step: number): HexColor {
  return ink.ordered[clamp(step, 0, ink.ordered.length - 1)]
}
