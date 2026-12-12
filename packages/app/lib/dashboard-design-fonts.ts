import {
  DASHBOARD_DESIGN_FONT_EXTENSIONS,
  DASHBOARD_DESIGN_FONT_NAME_PROBLEM,
  DASHBOARD_DESIGN_FONT_TWICE,
  DASHBOARD_DESIGN_FONT_URL_PROBLEM,
} from '@/constants/dashboard-design'
import type {
  DashboardDesignFontDraft,
  DashboardDesignFontFault,
} from '@/types/interfaces/dashboard-design'
import {
  DASHBOARD_DESIGN_FONT_FORMATS,
  DASHBOARD_DESIGN_FONT_NAME,
  DASHBOARD_DESIGN_FONT_SCHEME,
  DASHBOARD_DESIGN_FONT_STYLES,
  DASHBOARD_DESIGN_FONT_WEIGHT_NUMBERS,
  DASHBOARD_DESIGN_FONT_WEIGHTS,
} from '@repo/api/constants/dashboard-design'
import { DASHBOARD_SLOT } from '@repo/api/constants/dashboard-emails'
import type { DashboardDesignFont } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignFontFormat } from '@repo/api/types/types/dashboard-design'
import { createContext } from 'react'

export const DashboardDesignFontsContext = createContext<readonly DashboardDesignFont[]>([])

const addressOf = (url: string): URL | null => {
  try {
    return new URL(url.trim())
  } catch {
    return null
  }
}

export const designFontFormat = (url: string): DashboardDesignFontFormat => {
  const path = addressOf(url)?.pathname ?? ''
  const extension = path.slice(path.lastIndexOf('.') + 1).toLowerCase()
  return DASHBOARD_DESIGN_FONT_EXTENSIONS[extension] ?? DASHBOARD_DESIGN_FONT_FORMATS.WOFF2
}

const weightOf = (weight: DashboardDesignFont['weight']): number => {
  if (weight === undefined) return DASHBOARD_DESIGN_FONT_WEIGHT_NUMBERS[DASHBOARD_DESIGN_FONT_WEIGHTS.NORMAL]
  return typeof weight === 'number' ? weight : DASHBOARD_DESIGN_FONT_WEIGHT_NUMBERS[weight]
}

export const designFontWeight = (font: DashboardDesignFont): string => String(weightOf(font.weight))

export const designFontStyle = (font: DashboardDesignFont): string =>
  font.style ?? DASHBOARD_DESIGN_FONT_STYLES.NORMAL

export const designFontFault = (
  draft: DashboardDesignFontDraft,
  fonts: readonly DashboardDesignFont[],
): DashboardDesignFontFault | null => {
  const family = draft.family.trim()
  if (!DASHBOARD_DESIGN_FONT_NAME.test(family)) {
    return { field: 'family', message: DASHBOARD_DESIGN_FONT_NAME_PROBLEM() }
  }
  const address = addressOf(draft.url)
  if (
    !address ||
    address.protocol !== DASHBOARD_DESIGN_FONT_SCHEME ||
    draft.url.match(DASHBOARD_SLOT)
  ) {
    return { field: 'url', message: DASHBOARD_DESIGN_FONT_URL_PROBLEM() }
  }
  const twice = fonts.some(
    (font) =>
      font.family.toLowerCase() === family.toLowerCase() &&
      designFontWeight(font) === draft.weight &&
      designFontStyle(font) === draft.style,
  )
  return twice ? { field: 'family', message: DASHBOARD_DESIGN_FONT_TWICE() } : null
}

export const designFontOf = (draft: DashboardDesignFontDraft): DashboardDesignFont => ({
  family: draft.family.trim(),
  fallback: draft.fallback,
  url: draft.url.trim(),
  format: designFontFormat(draft.url),
  weight: Number(draft.weight),
  style: draft.style,
})

export const designFontFamilies = (fonts: readonly DashboardDesignFont[]): string[] => [
  ...new Set(fonts.map((font) => font.family)),
]

export const designFontNamed = (
  fonts: readonly DashboardDesignFont[],
  family: string | undefined,
): DashboardDesignFont | undefined =>
  family
    ? fonts.find((font) => font.family.toLowerCase() === family.trim().toLowerCase())
    : undefined
