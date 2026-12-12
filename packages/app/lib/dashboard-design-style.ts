import {
  DASHBOARD_DESIGN_BORDER_KEYS,
  DASHBOARD_DESIGN_BORDER_SHORTHAND,
  DASHBOARD_DESIGN_BORDER_STYLES,
  DASHBOARD_DESIGN_BOX_SHORTHAND,
  DASHBOARD_DESIGN_BOX_SUFFIXES,
  DASHBOARD_DESIGN_BOX_ZERO,
  DASHBOARD_DESIGN_COLOUR_KEYS,
  DASHBOARD_DESIGN_CSS_URL,
  DASHBOARD_DESIGN_NON_SWATCHES,
  DASHBOARD_DESIGN_PIXELS,
  DASHBOARD_DESIGN_SWATCHES_MAX,
} from '@/constants/dashboard-design-panels-inspector'
import { designFlatten } from '@/lib/dashboard-design'
import type { DashboardDesignBorder } from '@/types/interfaces/dashboard-design-panels'
import type {
  DashboardDesignBorderStyle,
  DashboardDesignBoxProperty,
  DashboardDesignStylePatch,
} from '@/types/types/dashboard-design-panels'
import {
  DASHBOARD_DESIGN_STYLE_CAPITAL,
  DASHBOARD_DESIGN_STYLE_PROPERTIES,
} from '@repo/api/constants/dashboard-design'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'
import { WHITESPACE_RUN } from '@repo/ui/constants/lib'
import { isCssColour } from '@repo/ui/lib/css-values'
import type { BoxSides } from '@repo/ui/types/types/ui'

const propertyOf = (key: string): string =>
  key.replace(DASHBOARD_DESIGN_STYLE_CAPITAL, (letter) => `-${letter.toLowerCase()}`)

export const designStyleOffered = (key: string): boolean =>
  Object.hasOwn(DASHBOARD_DESIGN_STYLE_PROPERTIES, propertyOf(key))

export const designStyleTakes = (key: string, value: string | number): boolean => {
  const patterns = DASHBOARD_DESIGN_STYLE_PROPERTIES[propertyOf(key)]
  if (!patterns) return false
  if (typeof value === 'number') return true
  const text = value.trim()
  return patterns.some((pattern) => pattern.test(text))
}

export const designStyleApplied = (
  style: DashboardDesignStyle | undefined,
  patch: DashboardDesignStylePatch,
): DashboardDesignStyle | undefined => {
  const next: DashboardDesignStyle = { ...style }
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === '') delete next[key]
    else if (designStyleTakes(key, value)) next[key] = value
  }
  return Object.keys(next).length > 0 ? next : undefined
}

export const designWithStyle = (
  block: DashboardDesignBlock,
  patch: DashboardDesignStylePatch,
): DashboardDesignBlock => {
  const style = designStyleApplied(block.style, patch)
  const { style: _before, ...rest } = block
  return style ? { ...rest, style } : rest
}

export const designWithDark = (
  block: DashboardDesignBlock,
  patch: DashboardDesignStylePatch,
): DashboardDesignBlock => {
  const dark = designStyleApplied(block.dark, patch)
  const { dark: _before, ...rest } = block
  return dark ? { ...rest, dark } : rest
}

export const designStyleText = (
  style: DashboardDesignStyle | undefined,
  key: string,
): string | undefined => {
  const value = style?.[key]
  if (value === undefined) return undefined
  return String(value).trim() || undefined
}

export const designCssUrlValue = (value: string | undefined): string => {
  if (!value) return ''
  return DASHBOARD_DESIGN_CSS_URL.exec(value.trim())?.[2]?.trim() ?? ''
}

export const designCssUrl = (url: string): string => `url(${url})`

const sideText = (value: string | number | undefined): string | undefined => {
  if (value === undefined) return undefined
  if (typeof value === 'number') {
    return value === 0 ? DASHBOARD_DESIGN_BOX_ZERO : `${value}${DASHBOARD_DESIGN_PIXELS}`
  }
  return value.trim() || undefined
}

const expandShorthand = (value: string | number | undefined): BoxSides => {
  if (typeof value === 'number') {
    const side = sideText(value)
    return [side, side, side, side]
  }
  const parts = (value ?? '').trim().split(WHITESPACE_RUN).filter(Boolean)
  const [top, right = top, bottom = top, left = right] = parts
  return [top, right, bottom, left]
}

const longhandKey = (property: DashboardDesignBoxProperty, index: number): string =>
  `${property}${DASHBOARD_DESIGN_BOX_SUFFIXES()[index] ?? ''}`

export const designReadSides = (
  style: DashboardDesignStyle | undefined,
  property: DashboardDesignBoxProperty,
): BoxSides => {
  const base = expandShorthand(style?.[property])
  const side = (index: number) => sideText(style?.[longhandKey(property, index)]) ?? base[index]
  return [side(0), side(1), side(2), side(3)]
}

const collapseSides = (sides: string[]): string => {
  const [top = DASHBOARD_DESIGN_BOX_ZERO, right = top, bottom = top, left = right] = sides
  if (top === right && top === bottom && top === left) return top
  if (top === bottom && right === left) return `${top} ${right}`
  if (right === left) return `${top} ${right} ${bottom}`
  return `${top} ${right} ${bottom} ${left}`
}

export const designSidesPatch = (
  property: DashboardDesignBoxProperty,
  sides: BoxSides,
): DashboardDesignStylePatch => {
  const longhands: DashboardDesignStylePatch = {}
  DASHBOARD_DESIGN_BOX_SUFFIXES().forEach((_suffix, index) => {
    longhands[longhandKey(property, index)] = undefined
  })
  if (sides.every((side) => side === undefined)) return { ...longhands, [property]: undefined }
  const shorthand = collapseSides(sides.map((side) => side ?? DASHBOARD_DESIGN_BOX_ZERO))
  if (DASHBOARD_DESIGN_BOX_SHORTHAND.test(shorthand)) {
    return { ...longhands, [property]: shorthand }
  }
  sides.forEach((side, index) => {
    longhands[longhandKey(property, index)] = side
  })
  return { ...longhands, [property]: undefined }
}

const borderStyleOf = (value: string): DashboardDesignBorderStyle | null =>
  valuesOf(DASHBOARD_DESIGN_BORDER_STYLES).find((style) => style === value.toLowerCase()) ?? null

export const designReadBorder = (
  value: string | number | undefined,
): DashboardDesignBorder | null => {
  if (typeof value !== 'string') return null
  const match = value.trim().match(DASHBOARD_DESIGN_BORDER_SHORTHAND)
  const style = match?.[2] ? borderStyleOf(match[2]) : null
  if (!match?.[1] || !style || !match[3]) return null
  return { width: `${match[1]}${DASHBOARD_DESIGN_PIXELS}`, style, colour: match[3].trim() }
}

export const designComposeBorder = ({ width, style, colour }: DashboardDesignBorder): string =>
  `${width} ${style} ${colour}`

export const designColoursOf = (
  body: readonly DashboardDesignBlock[],
  page: DashboardDesignStyle | undefined,
): string[] => {
  const found: string[] = []
  const add = (value: unknown) => {
    if (typeof value !== 'string') return
    const colour = value.trim()
    const key = colour.toLowerCase()
    if (!colour || DASHBOARD_DESIGN_NON_SWATCHES.includes(key)) return
    if (found.some((known) => known.toLowerCase() === key) || !isCssColour(colour)) return
    found.push(colour)
  }
  const scan = (style: DashboardDesignStyle | undefined) => {
    if (!style) return
    for (const key of DASHBOARD_DESIGN_COLOUR_KEYS) add(style[key])
    for (const key of DASHBOARD_DESIGN_BORDER_KEYS) add(designReadBorder(style[key])?.colour)
  }
  scan(page)
  for (const row of designFlatten([...body])) scan(row.block.style)
  return found.slice(0, DASHBOARD_DESIGN_SWATCHES_MAX)
}
