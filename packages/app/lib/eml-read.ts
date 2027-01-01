import {
  EML_BLANK_BYTES,
  EML_BOX_FIRST,
  EML_BOX_LINE_MOST,
  EML_BOX_NEXT,
  EML_BOX_START,
  EML_COUNT_LINE,
  EML_ERRORS,
  EML_HOPS_MOST,
  EML_HTML_LOOK,
  EML_KNOWN_HEADERS,
  EML_LIMITS,
  EML_LOOK_BYTES,
  EML_MOST,
  EML_OUTLOOK_MARK,
  EML_PGP_SIGNED_TEXT,
  EML_PGP_TEXT,
  EML_PGP_WORD,
  EML_REPEATS_MOST,
  EML_REPORT_BOUNCE,
  EML_REPORT_TYPE,
  EML_SEALED_TYPE,
  EML_SEAL_KINDS,
  EML_SIGNATURES_MOST,
  EML_SIGNED_TYPE,
  EML_SMIME_KIND,
  EML_SMIME_SEALED,
  EML_SMIME_SIGNED,
  EML_SMIME_TYPES,
  EML_SMIME_WORD,
  EML_TEXT_MARK,
  EML_TEXT_TYPE,
  EML_UTF16_MARKS,
} from '@/constants/eml'
import type {
  EmlBodies,
  EmlBox,
  EmlFile,
  EmlHeader,
  EmlMessage,
  EmlPart,
  EmlRead,
  EmlReading,
} from '@/types/interfaces/eml'
import { emlHops, emlLeave, emlResults, emlSignature } from '@/lib/eml-trace'
import { emlAddresses, emlDomainOf, emlMoment } from '@/lib/eml-fields'
import { emlLines, lineEndAt, startsWithBytes } from '@/lib/eml-bytes'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import { emlHeader, emlHeaders, emlPart } from '@/lib/eml-parts'
import type { EmlError, EmlSealKind } from '@/types/types/eml'
import { fileText, windowsText } from '@/lib/text-bytes'
import { emlBodies, emlFiles } from '@/lib/eml-bodies'
import { emlLine, emlOneLine } from '@/lib/eml-words'
import { bytesOfText } from '@/lib/site-tool-bytes'
import { emlPictureIds } from '@/lib/eml-pictures'

const refused = (error: EmlError): EmlRead => ({ error, message: null })

const boxEnd = (bytes: Uint8Array, from: number): number => {
  let start = from
  let isAfterBlank = false
  while (start < bytes.length) {
    const end = lineEndAt(bytes, start, bytes.length)
    if (isAfterBlank && startsWithBytes(bytes, EML_BOX_START, start)) {
      const line = windowsText(bytes.subarray(start, Math.min(end, start + EML_BOX_LINE_MOST)))
      if (EML_BOX_NEXT.test(line)) return start
    }
    isAfterBlank = end === start || (end === start + 1 && bytes[start] === 13)
    start = end + 1
  }
  return bytes.length
}

const firstLetter = (bytes: Uint8Array, from: number): number => {
  let at = from
  while (EML_BLANK_BYTES.has(bytes[at] ?? 0)) at += 1
  return at
}

const asOneMessage = (given: SiteToolBytes, isPasted: boolean): EmlBox => {
  const wide = EML_UTF16_MARKS.some((mark) => startsWithBytes(given, mark))
  const whole = wide ? bytesOfText(fileText(given) ?? '') : given
  const bytes = whole.subarray(
    firstLetter(whole, startsWithBytes(whole, EML_TEXT_MARK) ? EML_TEXT_MARK.length : 0),
  )
  const counted = EML_COUNT_LINE.exec(windowsText(bytes.subarray(0, 64)))
  if (counted) {
    const from = counted[0].length
    return {
      bytes: bytes.subarray(from, from + Number(counted[1])),
      isPasted: isPasted || wide,
      isMailbox: false,
    }
  }
  if (!EML_BOX_FIRST.test(windowsText(bytes.subarray(0, EML_BOX_LINE_MOST)))) {
    return { bytes, isPasted: isPasted || wide, isMailbox: false }
  }
  const from = lineEndAt(bytes, 0, bytes.length) + 1
  const end = boxEnd(bytes, from)
  return {
    bytes: bytes.subarray(from, end),
    isPasted: isPasted || wide,
    isMailbox: end < bytes.length,
  }
}

const partsIn = (part: EmlPart): EmlPart[] => [part, ...part.children.flatMap(partsIn)]

const sealOfPart = ({ type, params }: EmlPart): EmlSealKind | null => {
  const protocol = (params.get('protocol') ?? '').toLowerCase()
  const kind = (params.get(EML_SMIME_KIND) ?? '').toLowerCase()
  if (type === EML_SEALED_TYPE) return EML_SEAL_KINDS.PGP_SEALED
  if (EML_SMIME_TYPES.includes(type)) {
    if (EML_SMIME_SEALED.test(kind)) return EML_SEAL_KINDS.SMIME_SEALED
    return kind === EML_SMIME_SIGNED ? EML_SEAL_KINDS.SMIME_PACKED : null
  }
  if (type !== EML_SIGNED_TYPE) return null
  if (protocol.includes(EML_SMIME_WORD)) return EML_SEAL_KINDS.SMIME_SIGNED
  return protocol.includes(EML_PGP_WORD) ? EML_SEAL_KINDS.PGP_SIGNED : null
}

const sealOf = (root: EmlPart, { text }: EmlBodies): EmlSealKind | null => {
  const start = (text ?? '').slice(0, EML_LOOK_BYTES).trimStart()
  if (start.startsWith(EML_PGP_TEXT)) return EML_SEAL_KINDS.PGP_SEALED
  if (start.startsWith(EML_PGP_SIGNED_TEXT)) return EML_SEAL_KINDS.PGP_SIGNED
  return partsIn(root).map(sealOfPart).find(Boolean) ?? null
}

const shownFiles = (files: EmlFile[], html: string | null): EmlFile[] => {
  const wanted = emlPictureIds(html ?? '')
  return files.map((file) => ({
    ...file,
    isShown: file.contentId !== '' && wanted.has(file.contentId.toLowerCase()),
  }))
}

const valuesOf = (headers: EmlHeader[], wanted: string): string[] =>
  headers.filter(({ key }) => key === wanted).map(({ value }) => value)

const messageOf = (
  { bytes, isPasted, isMailbox }: EmlBox,
  headers: EmlHeader[],
  body: number,
): EmlMessage => {
  const { dashes, long } = emlLines(bytes, 0)
  const reading: EmlReading = {
    bytes,
    dashes,
    parts: 0,
    isPasted,
    isCut: false,
    limits: new Set(),
    charsets: new Set(),
  }
  const whole = { from: 0, to: bytes.length, first: 0, last: dashes.length }
  const root = emlPart(reading, whole, '', 0, EML_TEXT_TYPE)
  const bodies = emlBodies(reading, root, true)
  const addressesOf = (wanted: string) =>
    valuesOf(headers, wanted).slice(0, EML_REPEATS_MOST).flatMap(emlAddresses)
  const from = addressesOf('from')
  const domain = emlDomainOf(from[0]?.address ?? '')
  const received = valuesOf(headers, 'received')
  if (received.length > EML_HOPS_MOST) reading.limits.add(EML_LIMITS.HEADERS)
  return {
    bytes,
    body,
    isPasted,
    headers,
    subject: emlLine(emlHeader(headers, 'subject')),
    from,
    sender: addressesOf('sender'),
    replyTo: addressesOf('reply-to'),
    to: addressesOf('to'),
    cc: addressesOf('cc'),
    bcc: addressesOf('bcc'),
    envelope: addressesOf('return-path')[0]?.address ?? '',
    moment: emlMoment(emlHeader(headers, 'date')),
    messageId: emlOneLine(emlHeader(headers, 'message-id')),
    ...bodies,
    files: shownFiles(emlFiles(reading, root, true), bodies.html),
    hops: emlHops(received.slice(0, EML_HOPS_MOST)),
    checks: valuesOf(headers, 'authentication-results').map(emlResults),
    signatures: valuesOf(headers, 'dkim-signature')
      .slice(0, EML_SIGNATURES_MOST)
      .flatMap((value) => emlSignature(value, domain) ?? []),
    leave: emlLeave(headers),
    seal: sealOf(root, bodies),
    isBounce:
      root.type === EML_REPORT_TYPE &&
      (root.params.get('report-type') ?? '').toLowerCase() === EML_REPORT_BOUNCE,
    isCut: reading.isCut,
    isMailbox,
    longLines: long,
    limits: [...reading.limits],
    charsets: [...reading.charsets],
  }
}

export const emlRead = (given: SiteToolBytes, isPasted: boolean): EmlRead => {
  if (given.length > EML_MOST) return refused(EML_ERRORS.TOO_LARGE)
  if (startsWithBytes(given, EML_OUTLOOK_MARK)) return refused(EML_ERRORS.OUTLOOK)
  const box = asOneMessage(given, isPasted)
  const look = windowsText(box.bytes.subarray(0, EML_LOOK_BYTES))
  if (!look.trim()) return refused(EML_ERRORS.EMPTY)
  if (EML_HTML_LOOK.test(look)) return refused(EML_ERRORS.HTML)
  const { headers, body } = emlHeaders(box.bytes, 0, box.bytes.length)
  return headers.some(({ key }) => EML_KNOWN_HEADERS.has(key))
    ? { error: null, message: messageOf(box, headers, body) }
    : refused(EML_ERRORS.NOT_A_MESSAGE)
}
