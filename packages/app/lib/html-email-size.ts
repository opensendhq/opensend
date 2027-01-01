import {
  HTML_EMAIL_BYTES_A_KILOBYTE,
  HTML_EMAIL_SIZE_FORMAT,
  QUOTED_LINE_MOST,
} from '@/constants/html-email'
import { getLocale } from '@repo/messages/paraglide/runtime'

const isPlain = (byte: number): boolean => byte === 9 || (byte >= 32 && byte <= 126 && byte !== 61)

export const quotedPrintableSize = (bytes: Uint8Array): number => {
  let size = 0
  let line = 0
  for (let at = 0; at < bytes.length; at += 1) {
    const byte = bytes[at] ?? 0
    const next = bytes[at + 1]
    if (byte === 13 && next === 10) continue
    if (byte === 10) {
      size += 2
      line = 0
      continue
    }
    const ends = next === undefined || next === 10 || (next === 13 && bytes[at + 2] === 10)
    const blank = byte === 32 || byte === 9
    const cost = isPlain(byte) && !(blank && ends) ? 1 : 3
    if (line + cost > QUOTED_LINE_MOST - (ends ? 0 : 1)) {
      size += 3
      line = 0
    }
    size += cost
    line += cost
  }
  return size
}

export const emailKilobytes = (bytes: number): string =>
  `${new Intl.NumberFormat(getLocale(), HTML_EMAIL_SIZE_FORMAT).format(bytes / HTML_EMAIL_BYTES_A_KILOBYTE)} KB`

export const emailNumber = (value: number): string =>
  new Intl.NumberFormat(getLocale()).format(value)
