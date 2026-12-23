import {
  DASHBOARD_EMAIL_ROW_MAX_BYTES,
  DASHBOARD_JSON_BYTES_MOST,
  DASHBOARD_LETTER_MAX_BYTES,
  DASHBOARD_LETTER_TOO_LARGE,
} from '#api/constants/dashboard-emails'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { invalidBecause } from '#api/lib/dashboard/errors'
import { rowTextsOf } from '#api/lib/dashboard/row-text'
import type { DashboardEmailRow, DashboardLetterParts } from '#api/types/interfaces/dashboard'

const bytesOf = (text: string): number => new TextEncoder().encode(text).byteLength

const storedBytesOf = (part: string | null): number =>
  part === null ? 0 : bytesOf(JSON.stringify(part))

export const charactersOf = ({ html, text }: DashboardLetterParts): number =>
  (html?.length ?? 0) + (text?.length ?? 0)

export const letterThatFits = <Letter extends DashboardLetterParts>(letter: Letter): Letter => {
  const fitsAnyway =
    charactersOf(letter) * DASHBOARD_JSON_BYTES_MOST <= DASHBOARD_LETTER_MAX_BYTES
  if (fitsAnyway) return letter
  if (storedBytesOf(letter.html) + storedBytesOf(letter.text) > DASHBOARD_LETTER_MAX_BYTES) {
    throw invalidBecause(DASHBOARD_LETTER_TOO_LARGE)
  }
  return letter
}

export const emailFits = (email: DashboardEmailRow): boolean => {
  const characters =
    charactersOf(email) + JSON.stringify({ ...email, html: null, text: null }).length
  if (characters * DASHBOARD_JSON_BYTES_MOST <= DASHBOARD_EMAIL_ROW_MAX_BYTES) return true
  const { search, data } = rowTextsOf(DASHBOARD_COLLECTIONS.EMAILS, email)
  return bytesOf(search) + bytesOf(data) <= DASHBOARD_EMAIL_ROW_MAX_BYTES
}

export const emailThatFits = (email: DashboardEmailRow): DashboardEmailRow => {
  if (!emailFits(email)) throw invalidBecause(DASHBOARD_LETTER_TOO_LARGE)
  return email
}
