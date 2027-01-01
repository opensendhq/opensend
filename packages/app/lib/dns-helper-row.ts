import {
  DNS_HELPER_BREAKS,
  DNS_HELPER_CELLS,
  DNS_HELPER_DIGITS,
  DNS_HELPER_KINDS,
  DNS_HELPER_PRIORITY_LIKELY,
  DNS_HELPER_ROW_CELLS,
  DNS_HELPER_ROW_CLASS,
  DNS_HELPER_ROW_FIELDS,
  DNS_HELPER_ROW_LABEL_END,
  DNS_HELPER_ROW_LABELS,
  DNS_HELPER_ROW_SKIPPED,
  DNS_HELPER_ROW_TYPE,
  DNS_HELPER_ROW_TYPES,
  DNS_HELPER_ROW_WORDS,
  DNS_HELPER_SPACES,
  DNS_HELPER_TEXT_LIMIT,
} from '@/constants/dns-helper'
import { dnsHelperName, dnsHelperNameFits, dnsHelperPlain } from '@/lib/dns-helper-name'
import { dnsHelperKindOf, dnsHelperTarget, dnsHelperTxt } from '@/lib/dns-helper-value'
import { DNS_MX, DNS_NAMED_TYPES, DNS_ROOT_HOST, DNS_TXT } from '@/constants/dns-names'
import type { DnsHelperRow } from '@/types/interfaces/site-tool-dns-record-helper'
import type { DnsHelperRowField } from '@/types/types/site-tool-dns-record-helper'

const typeIn = (cell: string): string => {
  const [, type = ''] = DNS_HELPER_ROW_TYPE.exec(cell) ?? []
  return DNS_HELPER_ROW_TYPES[type.toLowerCase()] ?? ''
}

const labelIn = (line: string): DnsHelperRowField | null => {
  const [label = ''] = line.split(DNS_HELPER_ROW_LABEL_END, 1)
  return DNS_HELPER_ROW_LABELS[label.trim().toLowerCase()] ?? null
}

const afterLabel = (line: string): string => {
  const at = line.search(DNS_HELPER_ROW_LABEL_END)
  return at < 0 ? '' : line.slice(at + 1).trim()
}

const isHost = (cell: string): boolean => {
  if (cell === DNS_ROOT_HOST) return true
  if (DNS_HELPER_ROW_SKIPPED.includes(cell.toLowerCase())) return false
  return !DNS_HELPER_DIGITS.test(cell) && dnsHelperNameFits(dnsHelperName(cell))
}

const isTarget = (cell: string): boolean => {
  const { text } = dnsHelperTarget(cell, true)
  return text.includes('.') && dnsHelperNameFits(text)
}

const isEmail = (cell: string): boolean =>
  dnsHelperKindOf(dnsHelperTxt(cell).text) !== DNS_HELPER_KINDS.OTHER

const longest = (cells: string[]): string =>
  cells.reduce((most, cell) => (cell.length > most.length ? cell : most), '')

const hostBefore = (cells: string[], at: number): string =>
  cells.slice(0, at).findLast(isHost) ?? ''

const textRow = (type: string, cells: string[]): DnsHelperRow | null => {
  const email = cells.find(isEmail)
  const value = email || longest(cells.filter((cell) => !isHost(cell))) || longest(cells)
  const host = hostBefore(cells, cells.indexOf(value))
  const read = type ? Boolean(value) : Boolean(email && host)
  return read ? { type: DNS_TXT, host, value, priority: '' } : null
}

const targetRow = (type: string, cells: string[]): DnsHelperRow | null => {
  const at = cells.map(isTarget).lastIndexOf(true)
  if (at < 0) return null
  const mail = type === DNS_MX
  const target = dnsHelperTarget(cells[at] ?? '', mail)
  const numbers = cells
    .filter((cell) => DNS_HELPER_DIGITS.test(cell))
    .map(Number)
    .sort((one, other) => one - other)
  const [least = Infinity] = numbers
  const likely = numbers.length > 1 || least <= DNS_HELPER_PRIORITY_LIKELY

  return {
    type,
    host: hostBefore(cells, at),
    value: target.dotted ? `${target.text}.` : target.text,
    priority: target.priority || (mail && likely ? String(least) : ''),
  }
}

const rowOf = (type: string, cells: string[]): DnsHelperRow | null =>
  DNS_NAMED_TYPES.includes(type) ? targetRow(type, cells) : textRow(type, cells)

const zoneRow = (text: string): DnsHelperRow | null => {
  const words = text.split(DNS_HELPER_SPACES, DNS_HELPER_ROW_WORDS)
  const at = words.findIndex((word, index) => index > 0 && Boolean(typeIn(word)))
  const [host = ''] = words
  const between = words.slice(1, Math.max(at, 1)).map((word) => word.toLowerCase())
  const classed = between.includes(DNS_HELPER_ROW_CLASS)
  const plain = between.every(
    (word) => word === DNS_HELPER_ROW_CLASS || DNS_HELPER_DIGITS.test(word),
  )
  if (at < 1 || !plain || !isHost(host)) return null

  const rest = words
    .slice(0, at + 1)
    .reduce((left, word) => left.trimStart().slice(word.length), text)
    .trim()
  const opened = rest.startsWith('"') || rest.startsWith('(')
  if (!rest || !(classed || opened || !DNS_HELPER_CELLS.test(text))) return null

  const value = rest.startsWith('(') ? rest : (rest.split(DNS_HELPER_BREAKS)[0] ?? '')
  const type = typeIn(words[at] ?? '')
  return DNS_NAMED_TYPES.includes(type)
    ? targetRow(type, [host, value])
    : { type, host, value, priority: '' }
}

const labelledRow = (lines: string[]): DnsHelperRow | null => {
  const found = new Map<DnsHelperRowField, string>()
  let current: DnsHelperRowField | null = null
  for (const line of lines) {
    const label = labelIn(line)
    if (label && current && !found.has(current)) return null
    const text = label ? afterLabel(line) : line
    if (label) current = label
    if (!current || !text) continue
    const before = found.get(current)
    found.set(current, before ? `${before}\n${text}` : text)
  }

  const type = typeIn(found.get(DNS_HELPER_ROW_FIELDS.TYPE) ?? '')
  const host = found.get(DNS_HELPER_ROW_FIELDS.HOST) ?? ''
  const value = found.get(DNS_HELPER_ROW_FIELDS.VALUE) ?? ''
  if (!value || !(type || host)) return null
  return {
    type: type || (isEmail(value) ? DNS_TXT : ''),
    host,
    value,
    priority: found.get(DNS_HELPER_ROW_FIELDS.PRIORITY) ?? '',
  }
}

const cellsRow = (text: string): DnsHelperRow | null => {
  const cells = text
    .split(DNS_HELPER_CELLS, DNS_HELPER_ROW_CELLS)
    .map((cell) => cell.trim())
    .filter((cell) => cell && !(labelIn(cell) && !afterLabel(cell)))
  const types = cells.flatMap((cell, index) => (typeIn(cell) ? [index] : []))
  const one = cells.slice(0, types[1] ?? cells.length)
  if (one.length < 2) return null
  return rowOf(
    typeIn(one[types[0] ?? -1] ?? ''),
    one.filter((cell) => !typeIn(cell)),
  )
}

const isHead = (line: string): boolean => {
  const cells = line.split(DNS_HELPER_CELLS)
  return cells.length > 1 && cells.every((cell) => !cell.trim() || labelIn(cell) !== null)
}

export const dnsHelperRowOf = (raw: string): DnsHelperRow | null => {
  if (raw.length > DNS_HELPER_TEXT_LIMIT) return null
  const lines = dnsHelperPlain(raw)
    .split(DNS_HELPER_BREAKS)
    .map((line) => line.trim())
    .filter((line) => line && !isHead(line))
  const text = lines.join('\n')
  return zoneRow(text) ?? labelledRow(lines) ?? cellsRow(text)
}
