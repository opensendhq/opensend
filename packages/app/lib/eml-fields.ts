import {
  EML_ADDRESSES_MOST,
  EML_ADDRESS_BREAKS,
  EML_ADDRESS_MARK,
  EML_ALIGNMENTS,
  EML_BLANKS,
  EML_DATE,
  EML_DATE_MOST,
  EML_DOMAIN_ENDING,
  EML_DOMAIN_MOST,
  EML_MONTHS,
  EML_ROUTE,
  EML_ZONES,
  EML_ZONE_MARK,
  EML_ZONE_UNKNOWN,
} from '@/constants/eml'
import type { EmlAddress, EmlMoment } from '@/types/interfaces/eml'
import type { EmlAlignment } from '@/types/types/eml'
import { emlLine, unquoted } from '@/lib/eml-words'

export const withoutNotes = (text: string): string => {
  if (!text.includes('(')) return text
  const out: string[] = []
  let isQuoted = false
  let depth = 0
  for (let at = 0; at < text.length; at += 1) {
    const letter = text[at] ?? ''
    if (letter === '\\') {
      if (depth === 0) out.push(letter, text[at + 1] ?? '')
      at += 1
    } else if (isQuoted) {
      if (letter === '"') isQuoted = false
      out.push(letter)
    } else if (letter === '(') {
      depth += 1
    } else if (letter === ')' && depth > 0) {
      depth -= 1
    } else if (depth === 0) {
      if (letter === '"') isQuoted = true
      out.push(letter)
    }
  }
  return out.join('')
}

const noteOf = (text: string): string => {
  const isQuoted = text.trimStart().startsWith('"')
  const from = text.indexOf('(', isQuoted ? text.indexOf('"', text.indexOf('"') + 1) : 0)
  const to = text.lastIndexOf(')')
  return from >= 0 && to > from ? text.slice(from + 1, to) : ''
}

const isGroupEmpty = (text: string, from: number): boolean => {
  let depth = 0
  for (let at = from; at < text.length; at += 1) {
    const letter = text[at] ?? ''
    if (letter === '\\') at += 1
    else if (letter === '(') depth += 1
    else if (letter === ')' && depth > 0) depth -= 1
    else if (depth === 0 && letter.trim()) return letter === ';'
  }
  return false
}

const addressPieces = (text: string): string[] => {
  const pieces: string[] = []
  let start = 0
  let isQuoted = false
  let isAngled = false
  let isBracketed = false
  let depth = 0
  for (let at = 0; at < text.length && pieces.length < EML_ADDRESSES_MOST; at += 1) {
    const letter = text[at] ?? ''
    if (letter === '\\') {
      at += 1
    } else if (isQuoted) {
      if (letter === '"') isQuoted = false
    } else if (letter === '(') {
      depth += 1
    } else if (letter === ')' && depth > 0) {
      depth -= 1
    } else if (depth > 0) {
      continue
    } else if (letter === '"') {
      isQuoted = true
    } else if (letter === '<' || letter === '>') {
      isAngled = letter === '<'
      isBracketed = false
    } else if (letter === '[' || letter === ']') {
      isBracketed = letter === '['
    } else if (!isAngled && !isBracketed && EML_ADDRESS_BREAKS.includes(letter)) {
      if (letter !== ':' || isGroupEmpty(text, at + 1)) pieces.push(text.slice(start, at))
      start = at + 1
    }
  }
  return [...pieces, text.slice(start)].filter((piece) => piece.trim())
}

const plainAddress = (text: string): string => emlLine(text).replace(EML_ADDRESS_MARK, '$1')

const isAddress = (plain: string): boolean => {
  const open = plain.startsWith('"') ? plain.slice(plain.indexOf('"@') + 1) : plain
  return open.includes('@') && !open.includes(' ')
}

const addressOf = (written: string): EmlAddress => {
  const from = written.lastIndexOf('<')
  if (from >= 0) {
    const to = written.indexOf('>', from)
    const inside = withoutNotes(written.slice(from + 1, to === -1 ? undefined : to))
    const name = withoutNotes(written.slice(0, from))
    return {
      name: emlLine(unquoted(name)) || emlLine(noteOf(written.slice(0, from))),
      address: plainAddress(inside.replace(EML_ROUTE, '')),
    }
  }
  const bare = withoutNotes(written)
  const plain = plainAddress(bare)
  return isAddress(plain)
    ? { name: emlLine(noteOf(written)), address: plain }
    : { name: emlLine(unquoted(bare)), address: '' }
}

export const emlAddresses = (text: string): EmlAddress[] =>
  addressPieces(text)
    .map(addressOf)
    .filter(({ name, address }) => name || address)

export const emlDomainOf = (address: string): string =>
  address.includes('@')
    ? address
        .slice(address.lastIndexOf('@') + 1)
        .slice(0, EML_DOMAIN_MOST)
        .toLowerCase()
        .replace(EML_DOMAIN_ENDING, '')
    : ''

const zoneMinutes = (written: string): number | null => {
  const named = EML_ZONES.get(written.toLowerCase())
  if (named !== undefined) return named
  const zone = written.replace(EML_ZONE_MARK, '')
  const hours = Number(zone.slice(1, 3))
  const minutes = Number(zone.slice(3, 5))
  const isNumbered = zone.length > 1 && Number.isInteger(hours) && minutes < 60
  if (!isNumbered || zone === EML_ZONE_UNKNOWN) return null
  return (zone.startsWith('-') ? -1 : 1) * (hours * 60 + minutes)
}

const fullYear = (written: string): number => {
  const year = Number(written)
  if (written.length === 2 && year < 50) return year + 2000
  return written.length < 4 ? year + 1900 : year
}

export const emlMoment = (written: string): EmlMoment | null => {
  const text = withoutNotes(written.slice(0, EML_DATE_MOST)).replace(EML_BLANKS, ' ').trim()
  const found = EML_DATE.exec(text)
  if (!found) return null
  const [, day = '', month = '', year = '', hour = '', minute = '', second = '', zone = ''] = found
  const monthIndex = EML_MONTHS.indexOf(month.toLowerCase())
  if (monthIndex < 0 || Number(hour) > 23 || Number(minute) > 59 || Number(second) > 60) return null
  const local = Date.UTC(
    fullYear(year),
    monthIndex,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  )
  if (new Date(Date.UTC(fullYear(year), monthIndex, Number(day))).getUTCMonth() !== monthIndex) {
    return null
  }
  const minutes = zoneMinutes(zone)
  return { at: local - (minutes ?? 0) * 60_000, zone: minutes }
}

export const emlShared = (one: string, other: string): string => {
  const others = other.split('.').toReversed()
  const shared: string[] = []
  for (const [index, label] of one.split('.').toReversed().entries()) {
    if (others[index] !== label) break
    shared.unshift(label)
  }
  return shared.join('.')
}

export const emlAlignment = (one: string, other: string): EmlAlignment => {
  if (!one || !other) return EML_ALIGNMENTS.NONE
  if (one === other) return EML_ALIGNMENTS.SAME
  if (one.endsWith(`.${other}`) || other.endsWith(`.${one}`)) return EML_ALIGNMENTS.RELATED
  return emlShared(one, other).includes('.') ? EML_ALIGNMENTS.SIBLING : EML_ALIGNMENTS.NONE
}
