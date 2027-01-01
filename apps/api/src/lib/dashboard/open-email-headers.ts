import {
  OPEN_EMAIL_HEADER_NAME,
  OPEN_EMAIL_HEADERS_RELAYED,
  OPEN_EMAIL_IN_REPLY_TO,
  OPEN_EMAIL_KEPT_HEADERS,
  OPEN_EMAIL_REFERENCES,
  OPEN_EMAIL_SPACES,
  OPEN_EMAIL_THREAD_ID_MAX,
  OPEN_EMAIL_THREAD_IDS_MAX,
} from '#api/constants/open-email'
import type { OpenEmailHeadersRead } from '#api/types/interfaces/open-email'
import type { DashboardOutgoing } from '#api/types/interfaces/dashboard'
import { headersWithin } from '#api/lib/dashboard/relayed-headers'
import { messageIdsIn } from '#api/lib/dashboard/mail-text'

const fits = (id: string): boolean => id.length <= OPEN_EMAIL_THREAD_ID_MAX

const referencesOf = (value: string): string[] => {
  const known = messageIdsIn(value)
  const [first, ...later] = (known.length > 0 ? known : value.split(OPEN_EMAIL_SPACES)).filter(
    (id) => id !== '' && fits(id),
  )
  return first ? [first, ...later.slice(1 - OPEN_EMAIL_THREAD_IDS_MAX)] : []
}

const answeredOf = (value: string): string =>
  fits(value) ? value : (messageIdsIn(value).find(fits) ?? '')

export const openEmailHeadersOf = ({
  email,
  headers,
}: Pick<DashboardOutgoing, 'email' | 'headers'>): OpenEmailHeadersRead => {
  const read: OpenEmailHeadersRead = { custom: {}, inReplyTo: '', references: [] }
  for (const [name, value] of Object.entries({ ...email.headers, ...headers })) {
    const lower = name.toLowerCase()
    if (lower === OPEN_EMAIL_IN_REPLY_TO) read.inReplyTo = answeredOf(value.trim())
    else if (lower === OPEN_EMAIL_REFERENCES) read.references = referencesOf(value.trim())
    else read.custom[name] = value
  }
  return read
}

const fitting = (name: string, written: string): string | null => {
  const isTaken =
    OPEN_EMAIL_HEADER_NAME.test(name) && !OPEN_EMAIL_KEPT_HEADERS.includes(name.toLowerCase())
  return isTaken ? written.trim() : null
}

export const openEmailHeadersTaken = (headers: Record<string, string>): Record<string, string> =>
  headersWithin(headers, { fitting, most: OPEN_EMAIL_HEADERS_RELAYED })
