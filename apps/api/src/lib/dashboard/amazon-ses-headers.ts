import {
  AMAZON_SES_CODES,
  AMAZON_SES_HEADER_MAX,
  AMAZON_SES_HEADERS_MAX,
  AMAZON_SES_HEADERS_RELAYED,
  AMAZON_SES_OWN_HEADER_STEM,
  AMAZON_SES_OWN_HEADERS,
  AMAZON_SES_REFERENCES,
  amazonSesHeaderLong,
  amazonSesHeaderRefused,
} from '#api/constants/amazon-ses'
import { amazonSesReasonOf } from '#api/lib/dashboard/amazon-ses-failures'
import { referencesWithin } from '#api/lib/dashboard/mail-text'
import { wordsOf } from '#api/lib/dashboard/raw-letter'
import { headersWithin } from '#api/lib/dashboard/relayed-headers'
import type { AmazonSesHeadersRead, AmazonSesWireHeader } from '#api/types/interfaces/amazon-ses'
import type { DashboardOutgoing } from '#api/types/interfaces/dashboard'

const isAmazons = (lower: string): boolean =>
  AMAZON_SES_OWN_HEADERS.includes(lower) || lower.startsWith(AMAZON_SES_OWN_HEADER_STEM)

const roomOf = (name: string): number => AMAZON_SES_HEADER_MAX - name.length

const withinRoom = (name: string, written: string): string =>
  name.toLowerCase() === AMAZON_SES_REFERENCES ? referencesWithin(written, roomOf(name)) : written

export const amazonSesHeadersOf = ({
  email,
  headers,
}: DashboardOutgoing): AmazonSesHeadersRead => {
  const kept = new Map<string, AmazonSesWireHeader>()
  for (const [name, written] of [...Object.entries(email.headers), ...Object.entries(headers)]) {
    const lower = name.toLowerCase()
    const value = wordsOf(withinRoom(name, written))
    if (!value) continue
    if (isAmazons(lower)) return { headers: [], refused: amazonSesHeaderRefused(name) }
    if (value.length > roomOf(name)) return { headers: [], refused: amazonSesHeaderLong(name) }
    kept.set(lower, { Name: name, Value: value })
  }
  return {
    headers: [...kept.values()],
    refused:
      kept.size > AMAZON_SES_HEADERS_MAX ? amazonSesReasonOf(AMAZON_SES_CODES.HEADERS_MANY) : null,
  }
}

const fitting = (name: string, written: string): string | null => {
  const value = withinRoom(name, written.trim())
  const isTaken = !isAmazons(name.toLowerCase()) && wordsOf(value).length <= roomOf(name)
  return isTaken ? value : null
}

export const amazonSesHeadersTaken = (headers: Record<string, string>): Record<string, string> =>
  headersWithin(headers, {
    fitting,
    most: AMAZON_SES_HEADERS_RELAYED,
  })
