import {
  DASHBOARD_UNSUBSCRIBE_HEADER,
  DASHBOARD_UNSUBSCRIBE_POST_HEADER,
} from '#api/constants/dashboard-broadcasts'
import type { DashboardLetterFileProblems } from '#api/types/interfaces/dashboard-letters'

export const DASHBOARD_LETTER_FILE_PROBLEMS: DashboardLetterFileProblems = {
  UNREACHED: 'unreached',
  TOO_LARGE: 'too_large',
}

export const DASHBOARD_LETTER_FILE_TIMEOUT_MS: number = 20_000

export const DASHBOARD_HEADER_OWN_STEM: string = 'x-'

export const DASHBOARD_HEADER_LINE_BYTES: number = 4

export const DASHBOARD_UNSUBSCRIBE_HEADERS: readonly string[] = [
  DASHBOARD_UNSUBSCRIBE_HEADER.toLowerCase(),
  DASHBOARD_UNSUBSCRIBE_POST_HEADER.toLowerCase(),
]

export const DASHBOARD_LETTER_TYPE_TAIL: RegExp = /;.*$/s

export const DASHBOARD_LETTER_TYPE_SHAPE: RegExp = /^[\w.+-]+\/[\w.+-]+$/

export const DASHBOARD_LETTER_NAME_QUOTED: RegExp = /^"[^]*"$/

export const DASHBOARD_LETTER_NAME_ESCAPED: RegExp = /\\([^])/g
