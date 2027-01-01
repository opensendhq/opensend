import {
  EML_DEPTH_MOST,
  EML_DIGEST_TYPE,
  EML_FOLD,
  EML_HEADERS_MOST,
  EML_HEADER_NAME,
  EML_HEADER_NAME_MOST,
  EML_LIMITS,
  EML_MESSAGE_TYPE,
  EML_PARTS_MOST,
  EML_PARTS_PREFIX,
  EML_TEXT_TYPE,
  EML_TYPE,
  EML_VALUE_MOST,
} from '@/constants/eml'
import type {
  EmlHeader,
  EmlHeaders,
  EmlPart,
  EmlReading,
  EmlSpan,
  EmlSpans,
} from '@/types/interfaces/eml'
import { lineEndAt, startsWithBytes, withoutReturn } from '@/lib/eml-bytes'
import { emlField, emlOneLine } from '@/lib/eml-words'
import { bytesOfText } from '@/lib/site-tool-bytes'
import { guessedText } from '@/lib/text-bytes'

const headerText = (bytes: Uint8Array, from: number, to: number): string =>
  guessedText(bytes.subarray(from, Math.min(to, from + EML_VALUE_MOST)))
    .replace(EML_FOLD, '')
    .trim()

const nameAt = (bytes: Uint8Array, from: number, end: number): string => {
  const line = bytes.subarray(from, end)
  const colon = line.indexOf(58)
  if (colon < 1 || colon > EML_HEADER_NAME_MOST) return ''
  const name = String.fromCharCode(...line.subarray(0, colon)).trimEnd()
  return EML_HEADER_NAME.test(name) ? name : ''
}

export const emlHeaders = (bytes: Uint8Array, from: number, to: number): EmlHeaders => {
  const headers: EmlHeader[] = []
  let count = 0
  let name = ''
  let start = from
  let valueAt = from
  const keep = (end: number) => {
    if (!name) return
    count += 1
    if (count > EML_HEADERS_MOST) return
    headers.push({ name, key: name.toLowerCase(), value: headerText(bytes, valueAt, end) })
  }
  while (start < to) {
    const end = lineEndAt(bytes, start, to)
    const last = withoutReturn(bytes, start, end)
    const isFolded = bytes[start] === 32 || bytes[start] === 9
    if (last === start) {
      keep(start)
      return { headers, body: Math.min(end + 1, to), isLong: count > EML_HEADERS_MOST }
    }
    if (!isFolded || !name) {
      const next = nameAt(bytes, start, last)
      if (!next) break
      keep(start)
      name = next
      valueAt = bytes.indexOf(58, start) + 1
    }
    start = end + 1
  }
  keep(Math.min(start, to))
  return { headers, body: Math.min(start, to), isLong: count > EML_HEADERS_MOST }
}

export const emlHeader = (headers: EmlHeader[], wanted: string): string =>
  headers.find(({ key }) => key === wanted)?.value ?? ''

const boundaryAt = (bytes: Uint8Array, at: number, mark: number[], to: number): number => {
  if (!startsWithBytes(bytes, mark, at)) return 0
  let next = at + mark.length
  const isClosing = bytes[next] === 45 && bytes[next + 1] === 45
  if (isClosing) next += 2
  while (next < to && (bytes[next] === 32 || bytes[next] === 9 || bytes[next] === 13)) next += 1
  if (next < to && bytes[next] !== 10) return 0
  return isClosing ? 2 : 1
}

const beforeBreak = (bytes: Uint8Array, from: number, at: number): number =>
  at > from ? Math.max(from, withoutReturn(bytes, from, at - 1)) : from

const spansIn = (
  { bytes, dashes, limits }: EmlReading,
  span: EmlSpan,
  mark: number[],
): EmlSpans => {
  const spans: EmlSpan[] = []
  let open: EmlSpan | null = null
  for (let index = span.first; index < span.last; index += 1) {
    const at = dashes[index] ?? 0
    const found = boundaryAt(bytes, at, mark, span.to)
    if (found === 0) continue
    if (open) spans.push({ ...open, to: beforeBreak(bytes, open.from, at), last: index })
    if (found === 2) return { spans, isClosed: true }
    if (spans.length >= EML_PARTS_MOST) {
      limits.add(EML_LIMITS.PARTS)
      return { spans, isClosed: true }
    }
    const from = Math.min(lineEndAt(bytes, at, span.to) + 1, span.to)
    open = { from, to: span.to, first: index + 1, last: span.last }
  }
  return { spans: open ? [...spans, open] : spans, isClosed: false }
}

const bodySpan = (dashes: number[], span: EmlSpan, body: number): EmlSpan => {
  let { first } = span
  while (first < span.last && (dashes[first] ?? 0) < body) first += 1
  return { ...span, from: body, first }
}

export const emlPart = (
  reading: EmlReading,
  span: EmlSpan,
  id: string,
  depth: number,
  usual: string,
): EmlPart => {
  const { headers, body, isLong } = emlHeaders(reading.bytes, span.from, span.to)
  const kind = emlField(emlHeader(headers, 'content-type'))
  const place = emlField(emlHeader(headers, 'content-disposition'))
  const written = kind.value.toLowerCase()
  const type = EML_TYPE.test(written) ? written : usual
  const boundary = (kind.params.get('boundary') ?? '').trimEnd()
  const inside = bodySpan(reading.dashes, span, body)
  reading.parts += 1
  if (isLong) reading.limits.add(EML_LIMITS.HEADERS)
  const part: EmlPart = {
    id,
    type,
    params: kind.params,
    disposition: place.value.toLowerCase(),
    encoding: emlOneLine(
      emlField(emlHeader(headers, 'content-transfer-encoding')).value,
    ).toLowerCase(),
    given: place.params.get('filename') ?? kind.params.get('name') ?? '',
    contentId: emlOneLine(emlHeader(headers, 'content-id')),
    from: body,
    to: span.to,
    children: [],
  }
  if (!type.startsWith(EML_PARTS_PREFIX) || !boundary) return part
  if (depth >= EML_DEPTH_MOST) {
    reading.limits.add(EML_LIMITS.DEPTH)
    return part
  }
  const { spans, isClosed } = spansIn(reading, inside, [...bytesOfText(`--${boundary}`)])
  if (!isClosed && body < span.to) reading.isCut = true
  const next = type === EML_DIGEST_TYPE ? EML_MESSAGE_TYPE : EML_TEXT_TYPE
  for (const [index, child] of spans.entries()) {
    if (reading.parts >= EML_PARTS_MOST) {
      reading.limits.add(EML_LIMITS.PARTS)
      break
    }
    part.children.push(
      emlPart(reading, child, id ? `${id}.${index + 1}` : `${index + 1}`, depth + 1, next),
    )
  }
  return part
}
