import {
  DASHBOARD_DESIGN_FAMILY,
  DASHBOARD_DESIGN_FAMILY_SEPARATOR,
  DASHBOARD_DESIGN_FONT_BARE_NAME,
  DASHBOARD_DESIGN_FONT_QUOTES,
  DASHBOARD_DESIGN_FONT_SPACES,
  DASHBOARD_DESIGN_FONT_STYLES,
  DASHBOARD_DESIGN_FONT_URL_UNSAFE,
  DASHBOARD_DESIGN_FONT_WEIGHT_NUMBERS,
  DASHBOARD_DESIGN_FONT_WEIGHTS,
} from '#api/constants/dashboard-design'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignFont,
} from '#api/types/interfaces/dashboard-design'
import type {
  DashboardDesignFontStyle,
  DashboardDesignStyle,
} from '#api/types/types/dashboard-design'

const nameOf = (family: string): string =>
  family.replace(DASHBOARD_DESIGN_FONT_QUOTES, '').replace(DASHBOARD_DESIGN_FONT_SPACES, ' ').trim()

const firstOf = (stack: string): string => stack.split(DASHBOARD_DESIGN_FAMILY_SEPARATOR)[0] ?? ''

export const fontFamilyKey = (stack: string): string => nameOf(firstOf(stack)).toLowerCase()

const cssFamily = (family: string): string => {
  const name = nameOf(family)
  return DASHBOARD_DESIGN_FONT_BARE_NAME.test(name) ? name : `'${name}'`
}

const cssUrl = (url: string): string =>
  url.replace(DASHBOARD_DESIGN_FONT_URL_UNSAFE, (mark) => encodeURIComponent(mark))

export const fontWeightText = (font: DashboardDesignFont): string => {
  const weight = font.weight ?? DASHBOARD_DESIGN_FONT_WEIGHTS.NORMAL
  if (typeof weight === 'number') return String(weight)
  return weight === DASHBOARD_DESIGN_FONT_WEIGHTS.NORMAL || weight === DASHBOARD_DESIGN_FONT_WEIGHTS.BOLD
    ? String(DASHBOARD_DESIGN_FONT_WEIGHT_NUMBERS[weight])
    : weight
}

export const fontStyleOf = (font: DashboardDesignFont): DashboardDesignFontStyle =>
  font.style ?? DASHBOARD_DESIGN_FONT_STYLES.NORMAL

export const fontFaceKey = (font: DashboardDesignFont): string =>
  JSON.stringify([fontFamilyKey(font.family), fontWeightText(font), fontStyleOf(font)])

const fontFaceCss = (font: DashboardDesignFont): string =>
  [
    `@font-face{font-family:${cssFamily(font.family)}`,
    `font-style:${fontStyleOf(font)}`,
    `font-weight:${fontWeightText(font)}`,
    'font-display:swap',
    `mso-font-alt:${cssFamily(firstOf(font.fallback))}`,
    `src:url("${cssUrl(font.url)}") format('${font.format}')}`,
  ].join(';')

export const designFontsCss = (fonts: DashboardDesignFont[]): string =>
  fonts.map(fontFaceCss).join('')

const stacked = (style: DashboardDesignStyle, fallbacks: Map<string, string>): DashboardDesignStyle => {
  const family = style[DASHBOARD_DESIGN_FAMILY]
  if (typeof family !== 'string' || family.includes(DASHBOARD_DESIGN_FAMILY_SEPARATOR)) return style
  const fallback = fallbacks.get(fontFamilyKey(family))
  return fallback === undefined
    ? style
    : { ...style, [DASHBOARD_DESIGN_FAMILY]: `${cssFamily(family)}, ${fallback}` }
}

const stackedBlocks = (
  blocks: DashboardDesignBlock[],
  fallbacks: Map<string, string>,
): DashboardDesignBlock[] =>
  blocks.map((block) => ({
    ...block,
    ...(block.style ? { style: stacked(block.style, fallbacks) } : {}),
    ...(block.children ? { children: stackedBlocks(block.children, fallbacks) } : {}),
  }))

export const designWithFontFallbacks = (design: DashboardDesign): DashboardDesign => {
  const fallbacks = new Map<string, string>()
  for (const font of design.fonts ?? []) {
    const family = fontFamilyKey(font.family)
    if (!fallbacks.has(family)) fallbacks.set(family, font.fallback)
  }
  if (fallbacks.size === 0) return design
  return {
    ...design,
    ...(design.style ? { style: stacked(design.style, fallbacks) } : {}),
    body: stackedBlocks(design.body, fallbacks),
  }
}
