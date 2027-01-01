import {
  CLOUDFLARE_EMAIL_DATED,
  CLOUDFLARE_EMAIL_DATED_HEADERS,
  CLOUDFLARE_EMAIL_HEADER_FORMS,
  CLOUDFLARE_EMAIL_HEADER_MAX_BYTES,
  CLOUDFLARE_EMAIL_HEADER_WORDS,
  CLOUDFLARE_EMAIL_HEADERS,
  CLOUDFLARE_EMAIL_HEADERS_BYTES,
  CLOUDFLARE_EMAIL_HEADERS_MAX,
  CLOUDFLARE_EMAIL_LINKED,
  CLOUDFLARE_EMAIL_OPEN_LINK,
  CLOUDFLARE_EMAIL_REFERENCES,
  CLOUDFLARE_EMAIL_SAFE_LINK,
} from '#api/constants/cloudflare-email'
import {
  DASHBOARD_UNSUBSCRIBE_HEADER,
  DASHBOARD_UNSUBSCRIBE_POST_HEADER,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_HEADER_OWN_STEM,
  DASHBOARD_UNSUBSCRIBE_HEADERS,
} from '#api/constants/dashboard-letters'
import { referencesWithin } from '#api/lib/dashboard/mail-text'
import { headerBytesOf, headersWithin } from '#api/lib/dashboard/relayed-headers'
import type { CloudflareEmailHeadersRead } from '#api/types/interfaces/cloudflare-email'
import type { DashboardOutgoing } from '#api/types/interfaces/dashboard'

const isUnsubscribing = (name: string): boolean =>
  DASHBOARD_UNSUBSCRIBE_HEADERS.includes(name.toLowerCase())

const isListed = (lower: string): boolean =>
  lower.startsWith(DASHBOARD_HEADER_OWN_STEM) || CLOUDFLARE_EMAIL_HEADERS.includes(lower)

const valueOf = (lower: string, written: string): string => {
  const value = written.trim()
  if (lower === CLOUDFLARE_EMAIL_REFERENCES) {
    return referencesWithin(value, CLOUDFLARE_EMAIL_HEADER_MAX_BYTES)
  }
  return CLOUDFLARE_EMAIL_HEADER_WORDS.has(lower) ? value.toLowerCase() : value
}

const ownHeadersOf = (headers: Record<string, string>): [string, string][] => {
  const own = Object.entries(headers)
  const isOpen = own.some(
    ([name, value]) => isUnsubscribing(name) && CLOUDFLARE_EMAIL_OPEN_LINK.test(value),
  )
  return isOpen ? own.filter(([name]) => !isUnsubscribing(name)) : own
}

export const cloudflareEmailHeadersOf = ({
  email,
  headers,
}: DashboardOutgoing): CloudflareEmailHeadersRead => {
  const kept = new Map<string, string[]>()
  for (const [name, written] of [...Object.entries(email.headers), ...ownHeadersOf(headers)]) {
    const lower = name.toLowerCase()
    const value = valueOf(lower, written)
    if (!value) continue
    if (!isListed(lower)) return { headers: {}, refused: name }
    kept.set(lower, [name, value])
  }
  return { headers: Object.fromEntries(kept.values()), refused: null }
}

const isWellFormed = (lower: string, value: string): boolean => {
  const words = CLOUDFLARE_EMAIL_HEADER_WORDS.get(lower)
  if (words) return words.includes(value)
  if (CLOUDFLARE_EMAIL_HEADER_FORMS.get(lower)?.test(value) === false) return false
  if (CLOUDFLARE_EMAIL_DATED_HEADERS.includes(lower)) return CLOUDFLARE_EMAIL_DATED.test(value)
  if (lower !== DASHBOARD_UNSUBSCRIBE_HEADER.toLowerCase()) return true
  return CLOUDFLARE_EMAIL_LINKED.test(value) && !CLOUDFLARE_EMAIL_OPEN_LINK.test(value)
}

const fitting = (name: string, written: string): string | null => {
  const lower = name.toLowerCase()
  const value = valueOf(lower, written)
  const isTaken =
    isListed(lower) &&
    isWellFormed(lower, value) &&
    headerBytesOf(value) <= CLOUDFLARE_EMAIL_HEADER_MAX_BYTES
  return isTaken ? value : null
}

export const cloudflareEmailHeadersTaken = (
  headers: Record<string, string>,
): Record<string, string> => {
  const kept = headersWithin(headers, {
    fitting,
    most: CLOUDFLARE_EMAIL_HEADERS_MAX,
    bytes: CLOUDFLARE_EMAIL_HEADERS_BYTES,
  })
  const isNamed = (name: string, wanted: string): boolean =>
    name.toLowerCase() === wanted.toLowerCase()
  const hasSafeLink = Object.entries(kept).some(
    ([name, value]) =>
      isNamed(name, DASHBOARD_UNSUBSCRIBE_HEADER) && CLOUDFLARE_EMAIL_SAFE_LINK.test(value),
  )
  if (hasSafeLink) return kept
  return Object.fromEntries(
    Object.entries(kept).filter(([name]) => !isNamed(name, DASHBOARD_UNSUBSCRIBE_POST_HEADER)),
  )
}
