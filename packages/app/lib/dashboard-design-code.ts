import {
  DASHBOARD_DESIGN_CODE_FRAME,
  DASHBOARD_DESIGN_CODE_NEAR,
  DASHBOARD_DESIGN_CODE_STYLE_CLOSE,
  DASHBOARD_DESIGN_CODE_STYLE_OPEN,
  designCodeCount,
  designCodeOver,
  designCssBanned,
} from '@/constants/dashboard-design-code'
import type { DashboardDesignCodeFrame } from '@/types/interfaces/dashboard-design-panels'
import { DASHBOARD_ERROR_KEYS } from '@repo/api/constants/dashboard'
import { DASHBOARD_DESIGN_CSS_BANNED } from '@repo/api/constants/dashboard-design'
import { DASHBOARD_ERROR_CODES } from '@repo/api/constants/dashboard-sets'
import { errorData } from '@repo/client/lib/query-errors'
import { createContext } from 'react'

export const DashboardDesignCodeContext = createContext<DashboardDesignCodeFrame>(
  DASHBOARD_DESIGN_CODE_FRAME,
)

export const designCodeFault = (
  text: string,
  max: number,
  problem?: (text: string) => string | null,
): string | null =>
  text.length > max ? designCodeOver(text.length - max) : (problem?.(text) ?? null)

export const designCodeNear = (text: string, max: number): string | null =>
  text.length >= max * DASHBOARD_DESIGN_CODE_NEAR ? designCodeCount(text.length, max) : null

export const designCodePreview = (css: string, code: string): string | null =>
  code.trim() === ''
    ? null
    : `${css ? `${DASHBOARD_DESIGN_CODE_STYLE_OPEN}${css}${DASHBOARD_DESIGN_CODE_STYLE_CLOSE}` : ''}${code}`

export const designRefusal = (error: unknown): string | null => {
  const refused =
    errorData(error)?.messageKey === DASHBOARD_ERROR_KEYS[DASHBOARD_ERROR_CODES.VALIDATION_ERROR]
  return refused && error instanceof Error && error.message ? error.message : null
}

export const designCssProblem = (css: string): string | null => {
  const lower = css.toLowerCase()
  const banned = DASHBOARD_DESIGN_CSS_BANNED.find((word) => lower.includes(word))
  return banned ? designCssBanned(banned) : null
}

export const designCssPreview = (
  html: string | null,
  saved: string,
  draft: string,
): string | null => {
  if (html === null) return null
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const own = saved
    ? [...parsed.head.querySelectorAll('style')].find((sheet) => sheet.textContent === saved)
    : undefined
  const sheet = own ?? parsed.createElement('style')
  sheet.textContent = draft
  if (!own) parsed.head.append(sheet)
  return parsed.documentElement.outerHTML
}
