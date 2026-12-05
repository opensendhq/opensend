import {
  CSS_COLOUR_PATTERNS,
  CSS_LENGTH_PATTERN,
  LENGTH_PRECISION,
  NUDGE_STEP,
  NUDGE_STEP_FINE,
  NUDGE_STEP_LARGE,
} from '#ui/constants/lib'
import { parseCssColor, toHex } from '#ui/lib/chart-ink'
import type { Hsv, LengthRules, NudgeModifiers, ParsedLength } from '#ui/types/interfaces/lib'
import type { HexColor, LengthReading } from '#ui/types/types/lib'
import type { BoxSides } from '#ui/types/types/ui'

export const roundAmount = (amount: number): number =>
  Math.round(amount * LENGTH_PRECISION) / LENGTH_PRECISION

export const parseLength = (value: string | number | undefined): ParsedLength | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? { amount: value, unit: '' } : null
  if (typeof value !== 'string') return null
  const match = value.trim().match(CSS_LENGTH_PATTERN)
  if (!match?.[1]) return null
  const amount = Number.parseFloat(match[1])
  return Number.isFinite(amount) ? { amount, unit: (match[2] ?? '').toLowerCase() } : null
}

export const formatLength = (amount: number, unit: string): string => `${roundAmount(amount)}${unit}`

export const nudgeStep = ({ shiftKey, altKey }: NudgeModifiers): number =>
  shiftKey ? NUDGE_STEP_LARGE : altKey ? NUDGE_STEP_FINE : NUDGE_STEP

export const readLengthText = (text: string, rules: LengthRules): LengthReading => {
  const trimmed = text.trim().toLowerCase()
  if (!trimmed) return { ok: true, value: undefined }
  if (rules.keywords?.includes(trimmed)) return { ok: true, value: trimmed }
  const parsed = parseLength(trimmed)
  if (!parsed) return { ok: false }
  const unit = parsed.unit || rules.defaultUnit
  if (!rules.units.includes(unit)) return { ok: false }
  const amount = rules.min === undefined ? parsed.amount : Math.max(rules.min, parsed.amount)
  return { ok: true, value: formatLength(amount, unit) }
}

export const replaceSide = (sides: BoxSides, index: number, next: string | undefined): BoxSides => [
  index === 0 ? next : sides[0],
  index === 1 ? next : sides[1],
  index === 2 ? next : sides[2],
  index === 3 ? next : sides[3],
]

export const isCssColour = (value: string): boolean => {
  const trimmed = value.trim()
  if (!CSS_COLOUR_PATTERNS.some((pattern) => pattern.test(trimmed))) return false
  return typeof CSS === 'undefined' || CSS.supports('color', trimmed)
}

export const colourToHex = (value: string | undefined): HexColor | null => {
  if (!value) return null
  const direct = parseCssColor(value)
  if (direct) return toHex(direct)
  if (typeof document === 'undefined' || !isCssColour(value)) return null
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return null
  context.fillStyle = value.trim()
  const resolved = parseCssColor(String(context.fillStyle))
  return resolved ? toHex(resolved) : null
}

export const hexToHsv = (hex: string): Hsv => {
  const rgb = parseCssColor(hex)
  const red = (rgb?.[0] ?? 0) / 255
  const green = (rgb?.[1] ?? 0) / 255
  const blue = (rgb?.[2] ?? 0) / 255
  const max = Math.max(red, green, blue)
  const spread = max - Math.min(red, green, blue)
  const sector =
    spread === 0
      ? 0
      : max === red
        ? ((green - blue) / spread + 6) % 6
        : max === green
          ? (blue - red) / spread + 2
          : (red - green) / spread + 4
  return { h: sector * 60, s: max === 0 ? 0 : spread / max, v: max }
}

export const hsvToHex = ({ h, s, v }: Hsv): HexColor => {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return toHex([channel(5), channel(3), channel(1)])
}
