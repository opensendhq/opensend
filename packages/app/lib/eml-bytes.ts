import {
  EML_BASE64,
  EML_BASE64_ALPHABET,
  EML_HEX_DIGITS,
  EML_LINE_MOST,
  EML_QUOTED,
} from '@/constants/eml'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import type { EmlLines } from '@/types/interfaces/eml'

const valuesOf = (...alphabets: string[]): Int8Array => {
  const values = new Int8Array(256).fill(-1)
  for (const letters of alphabets) {
    for (let value = 0; value < letters.length; value += 1) {
      values[letters.charCodeAt(value)] = value
    }
  }
  return values
}

const base64Values = valuesOf(EML_BASE64_ALPHABET)

const hexValues = valuesOf(EML_HEX_DIGITS, EML_HEX_DIGITS.toUpperCase())

const hexValue = (byte: number | undefined): number => hexValues[byte ?? 0] ?? -1

const isBlank = (byte: number | undefined): boolean => byte === 32 || byte === 9

export const startsWithBytes = (bytes: Uint8Array, mark: number[], at: number = 0): boolean =>
  mark.every((byte, index) => bytes[at + index] === byte)

export const base64Bytes = (bytes: Uint8Array): SiteToolBytes => {
  const out = new Uint8Array(Math.ceil((bytes.length * 3) / 4))
  let size = 0
  let held = 0
  let bits = 0
  for (let at = 0; at < bytes.length; at += 1) {
    const byte = bytes[at] ?? 0
    const value = base64Values[byte] ?? -1
    if (byte === 61) bits = 0
    if (value < 0) continue
    held = ((held << 6) | value) & 0xffff
    bits += 6
    if (bits < 8) continue
    bits -= 8
    out[size] = (held >> bits) & 0xff
    size += 1
  }
  return out.subarray(0, size)
}

const afterBlanks = (bytes: Uint8Array, from: number): number => {
  let at = from
  while (isBlank(bytes[at])) at += 1
  return at
}

const lineBreakAt = (bytes: Uint8Array, at: number): number => {
  if (at >= bytes.length) return at
  if (bytes[at] === 10) return at + 1
  return bytes[at] === 13 && bytes[at + 1] === 10 ? at + 2 : -1
}

export const quotedBytes = (bytes: Uint8Array): SiteToolBytes => {
  const out = new Uint8Array(bytes.length)
  let size = 0
  let at = 0
  while (at < bytes.length) {
    const byte = bytes[at] ?? 0
    if (isBlank(byte)) {
      const end = afterBlanks(bytes, at)
      const isPadding = lineBreakAt(bytes, end) >= 0
      if (!isPadding) {
        out.set(bytes.subarray(at, end), size)
        size += end - at
      }
      at = end
      continue
    }
    if (byte === 61) {
      const high = hexValue(bytes[at + 1])
      const low = hexValue(bytes[at + 2])
      if (high >= 0 && low >= 0) {
        out[size] = high * 16 + low
        size += 1
        at += 3
        continue
      }
      const next = lineBreakAt(bytes, afterBlanks(bytes, at + 1))
      if (next >= 0) {
        at = next
        continue
      }
    }
    out[size] = byte
    size += 1
    at += 1
  }
  return out.subarray(0, size)
}

export const decodedBytes = (bytes: SiteToolBytes, encoding: string): SiteToolBytes => {
  if (encoding === EML_BASE64) return base64Bytes(bytes)
  return encoding === EML_QUOTED ? quotedBytes(bytes) : bytes
}

export const lineEndAt = (bytes: Uint8Array, from: number, most: number): number => {
  const end = bytes.indexOf(10, from)
  return end === -1 || end > most ? most : end
}

export const withoutReturn = (bytes: Uint8Array, from: number, end: number): number =>
  end > from && bytes[end - 1] === 13 ? end - 1 : end

export const emlLines = (bytes: Uint8Array, from: number): EmlLines => {
  const lines: EmlLines = { dashes: [], long: 0 }
  let start = from
  while (start < bytes.length) {
    const end = lineEndAt(bytes, start, bytes.length)
    if (withoutReturn(bytes, start, end) - start > EML_LINE_MOST) lines.long += 1
    if (bytes[start] === 45 && bytes[start + 1] === 45) lines.dashes.push(start)
    start = end + 1
  }
  return lines
}
