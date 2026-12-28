import { DASHBOARD_MISSING_CODE } from '@/constants/dashboard-gate'
import {
  DASHBOARD_LETTER_HOLDS,
  DASHBOARD_LETTER_PASSING_CODES,
  DASHBOARD_LETTER_REFUSALS,
  DASHBOARD_LETTER_UNANSWERED_CODES,
} from '@/constants/dashboard-letter'
import type { DashboardLetterHoldKind } from '@/types/types/dashboard-letter'
import { errorData } from '@repo/client/lib/query-errors'

export const letterRefusalOf = (error: unknown): DashboardLetterHoldKind | null => {
  const data = errorData(error)
  if (data?.code === DASHBOARD_MISSING_CODE) return DASHBOARD_LETTER_HOLDS.GONE
  return DASHBOARD_LETTER_REFUSALS[data?.messageKey ?? ''] ?? null
}

export const isUnreached = (error: unknown): boolean => errorData(error) === undefined

export const isAnswered = (error: unknown): boolean => {
  const code = errorData(error)?.code
  return code !== undefined && !DASHBOARD_LETTER_UNANSWERED_CODES.includes(code)
}

export const isPassing = (error: unknown): boolean =>
  !isAnswered(error) || DASHBOARD_LETTER_PASSING_CODES.includes(errorData(error)?.code ?? '')
