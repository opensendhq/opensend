import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_DESIGN_FONT_FORMATS } from '#api/constants/dashboard-design'
import {
  DASHBOARD_FONT_STACK_SPLIT,
  DASHBOARD_FONT_STACK_QUOTES,
  DASHBOARD_HOSTED_FONTS,
} from '#api/constants/dashboard-images'
import { fillPath } from '#api/constants/paths'
import { TRAILING_SLASHES } from '#api/constants/urls'
import type { DashboardDesign, DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'

const familyOf = (style: DashboardDesignStyle | undefined): string[] => {
  const stack = style?.fontFamily
  if (typeof stack !== 'string') return []
  const [first = ''] = stack.split(DASHBOARD_FONT_STACK_SPLIT)
  const family = first.trim().replace(DASHBOARD_FONT_STACK_QUOTES, '').trim().toLowerCase()
  return family ? [family] : []
}

const familiesIn = (blocks: DashboardDesignBlock[]): string[] =>
  blocks.flatMap((block) => [
    ...familyOf(block.style),
    ...familyOf(block.dark),
    ...familiesIn(block.children ?? []),
  ])

export const withHostedFonts = (design: DashboardDesign, appUrl: string | null): DashboardDesign => {
  if (!appUrl) return design
  const named = new Set([
    ...familyOf(design.style),
    ...familyOf(design.dark),
    ...familiesIn(design.body),
  ])
  const held = new Set((design.fonts ?? []).map((font) => font.family.toLowerCase()))
  const origin = appUrl.replace(TRAILING_SLASHES, '')
  const added = DASHBOARD_HOSTED_FONTS.filter((font) => {
    const family = font.family.toLowerCase()
    return named.has(family) && !held.has(family)
  }).map((font) => ({
    family: font.family,
    fallback: font.fallback,
    url: `${origin}${fillPath(APP_PATHS.HOSTED_FONT, { file: font.file })}`,
    format: DASHBOARD_DESIGN_FONT_FORMATS.WOFF2,
    weight: font.weight,
  }))
  return added.length === 0 ? design : { ...design, fonts: [...(design.fonts ?? []), ...added] }
}
