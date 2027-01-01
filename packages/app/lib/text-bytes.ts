import {
  TEXT_BINARY_LOOK,
  TEXT_CHARSET_NAMES,
  TEXT_HEAD_BYTES,
  TEXT_LETTERS_LOST,
  TEXT_LETTERS_WIDE,
  TEXT_NOTHING,
  TEXT_UTF16_MARKS,
  TEXT_UTF8,
  TEXT_WINDOWS,
} from '@/constants/text-bytes'
import { HTML_EMAIL_CHARSET } from '@/constants/html-email'

export const textIn = (bytes: Uint8Array, charset: string): string | null => {
  const label = charset.trim().toLowerCase()
  try {
    return new TextDecoder(TEXT_CHARSET_NAMES.get(label) ?? label).decode(bytes)
  } catch {
    return null
  }
}

export const exactText = (bytes: Uint8Array): string | null => {
  try {
    return new TextDecoder(TEXT_UTF8, { fatal: true }).decode(bytes)
  } catch {
    return null
  }
}

export const windowsText = (bytes: Uint8Array): string =>
  new TextDecoder(TEXT_WINDOWS).decode(bytes)

const mostlyText = (bytes: Uint8Array): string => {
  const text = new TextDecoder(TEXT_UTF8).decode(bytes)
  const lost = text.match(TEXT_LETTERS_LOST)?.length ?? 0
  const wide = text.match(TEXT_LETTERS_WIDE)?.length ?? 0
  return wide - lost > lost ? text : windowsText(bytes)
}

export const guessedText = (bytes: Uint8Array): string => exactText(bytes) ?? mostlyText(bytes)

export const fileText = (bytes: Uint8Array): string | null => {
  const wide = TEXT_UTF16_MARKS.get(bytes.subarray(0, 2).join(','))
  if (wide) return textIn(bytes, wide)
  const named = HTML_EMAIL_CHARSET.exec(windowsText(bytes.subarray(0, TEXT_HEAD_BYTES)))?.[1]
  const text = exactText(bytes) ?? (named && textIn(bytes, named)) ?? windowsText(bytes)
  return text.slice(0, TEXT_BINARY_LOOK).includes(TEXT_NOTHING) ? null : text
}
