import {
  DMARC_DEFLATE_FORMAT,
  DMARC_EMAIL_BASE64,
  DMARC_EMAIL_BOUNDARY,
  DMARC_EMAIL_ENCODING_HEADER,
  DMARC_EMAIL_FAILURE,
  DMARC_EMAIL_HEAD,
  DMARC_EMAIL_KIND_HEADER,
  DMARC_EMAIL_MAILBOX_LINE,
  DMARC_EMAIL_MESSAGE,
  DMARC_EMAIL_PROSE,
  DMARC_EMAIL_QUOTED,
  DMARC_EMAIL_XML,
  DMARC_ENCODING,
  DMARC_ENCODING_REACH,
  DMARC_FILE_ERRORS,
  DMARC_GZIP_FORMAT,
  DMARC_GZIP_MAGIC,
  DMARC_MAX_BYTES,
  DMARC_MAX_FILES,
  DMARC_MAX_NESTING,
  DMARC_PIECE_BYTES,
  DMARC_PLAIN_ENCODING,
  DMARC_QUOTED_BREAK,
  DMARC_QUOTED_BYTE,
  DMARC_TLS_REPORT,
  DMARC_WIDE_ENCODINGS,
  DMARC_ZIP_COMMENT_BYTES,
  DMARC_ZIP_DEFLATED,
  DMARC_ZIP_EMPTY_MAGIC,
  DMARC_ZIP_END_BYTES,
  DMARC_ZIP_END_SIGNATURE,
  DMARC_ZIP_ENTRY_BYTES,
  DMARC_ZIP_ENTRY_SIGNATURE,
  DMARC_ZIP_FILE_BYTES,
  DMARC_ZIP_FILE_SIGNATURE,
  DMARC_ZIP_HIDDEN,
  DMARC_ZIP_LARGE_COUNT,
  DMARC_ZIP_LARGE_SIZE,
  DMARC_ZIP_LOCKED_FLAG,
  DMARC_ZIP_MAGIC,
  DMARC_ZIP_REPORT,
  DMARC_ZIP_STORED,
} from '@/constants/dmarc-report'
import { XML_BYTE_ORDER_MARK } from '@/constants/plain-xml'
import { bytesOfBase64 } from '@/lib/site-tool-bytes'
import type {
  DmarcBudget,
  DmarcEmail,
  DmarcEmailPart,
  DmarcTexts,
  DmarcZipEntry,
} from '@/types/interfaces/dmarc-report'
import type { DmarcFileBytes, DmarcFileError } from '@/types/types/dmarc-report'

export const dmarcBudget = (): DmarcBudget => ({ bytes: DMARC_MAX_BYTES, files: DMARC_MAX_FILES })

const refused = (error: DmarcFileError): DmarcTexts => ({ texts: [], error })

const startsWith = (bytes: DmarcFileBytes, magic: number[]): boolean =>
  magic.every((byte, index) => bytes[index] === byte)

const isPacked = (bytes: DmarcFileBytes): boolean =>
  startsWith(bytes, DMARC_GZIP_MAGIC) || startsWith(bytes, DMARC_ZIP_MAGIC)

const inPieces = (bytes: DmarcFileBytes): ReadableStream<DmarcFileBytes> => {
  let at = 0
  return new ReadableStream({
    pull(controller) {
      if (at >= bytes.length) {
        controller.close()
        return
      }
      controller.enqueue(bytes.slice(at, at + DMARC_PIECE_BYTES))
      at += DMARC_PIECE_BYTES
    },
  })
}

const joined = (parts: Uint8Array[], size: number): DmarcFileBytes => {
  const whole = new Uint8Array(size)
  let at = 0
  for (const part of parts) {
    whole.set(part, at)
    at += part.length
  }
  return whole
}

const inflated = async (
  bytes: DmarcFileBytes,
  format: CompressionFormat,
  budget: DmarcBudget,
): Promise<DmarcFileBytes | DmarcFileError> => {
  const reader = inPieces(bytes).pipeThrough(new DecompressionStream(format)).getReader()
  const parts: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) {
        budget.bytes -= size
        return joined(parts, size)
      }
      size += value.length
      if (size > budget.bytes) {
        void reader.cancel().catch(() => undefined)
        return DMARC_FILE_ERRORS.UNPACKS_TOO_BIG
      }
      parts.push(value)
    }
  } catch {
    return DMARC_FILE_ERRORS.DAMAGED
  }
}

const zipEnd = (view: DataView): number => {
  const last = view.byteLength - DMARC_ZIP_END_BYTES
  for (let at = last; at >= Math.max(0, last - DMARC_ZIP_COMMENT_BYTES); at -= 1) {
    if (view.getUint32(at, true) === DMARC_ZIP_END_SIGNATURE) return at
  }
  return -1
}

export const zipEntriesOf = (bytes: DmarcFileBytes): DmarcZipEntry[] | DmarcFileError => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const end = zipEnd(view)
  if (end === -1) return DMARC_FILE_ERRORS.DAMAGED
  const count = view.getUint16(end + 10, true)
  const size = view.getUint32(end + 12, true)
  const offset = view.getUint32(end + 16, true)
  if (count === DMARC_ZIP_LARGE_COUNT || offset === DMARC_ZIP_LARGE_SIZE) {
    return DMARC_FILE_ERRORS.ZIP_KIND
  }
  const shift = end - size - offset
  if (shift < 0) return DMARC_FILE_ERRORS.DAMAGED
  const names = new TextDecoder()
  const entries: DmarcZipEntry[] = []
  let at = offset + shift
  for (let index = 0; index < count; index += 1) {
    if (at + DMARC_ZIP_ENTRY_BYTES > end) return DMARC_FILE_ERRORS.DAMAGED
    if (view.getUint32(at, true) !== DMARC_ZIP_ENTRY_SIGNATURE) return DMARC_FILE_ERRORS.DAMAGED
    const nameBytes = view.getUint16(at + 28, true)
    const nameStart = at + DMARC_ZIP_ENTRY_BYTES
    entries.push({
      name: names.decode(bytes.subarray(nameStart, nameStart + nameBytes)),
      locked: (view.getUint16(at + 8, true) & DMARC_ZIP_LOCKED_FLAG) !== 0,
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      start: view.getUint32(at + 42, true) + shift,
    })
    at = nameStart + nameBytes + view.getUint16(at + 30, true) + view.getUint16(at + 32, true)
  }
  return entries
}

const zipContent = async (
  bytes: DmarcFileBytes,
  entry: DmarcZipEntry,
  budget: DmarcBudget,
): Promise<DmarcFileBytes | DmarcFileError> => {
  if (entry.locked) return DMARC_FILE_ERRORS.LOCKED
  if (entry.size === DMARC_ZIP_LARGE_SIZE) return DMARC_FILE_ERRORS.ZIP_KIND
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const { start } = entry
  if (start + DMARC_ZIP_FILE_BYTES > bytes.length) return DMARC_FILE_ERRORS.DAMAGED
  if (view.getUint32(start, true) !== DMARC_ZIP_FILE_SIGNATURE) return DMARC_FILE_ERRORS.DAMAGED
  const from =
    start + DMARC_ZIP_FILE_BYTES + view.getUint16(start + 26, true) + view.getUint16(start + 28, true)
  if (from + entry.size > bytes.length) return DMARC_FILE_ERRORS.DAMAGED
  const packed = bytes.subarray(from, from + entry.size)
  if (entry.method === DMARC_ZIP_STORED) {
    budget.bytes -= entry.size
    return budget.bytes < 0 ? DMARC_FILE_ERRORS.UNPACKS_TOO_BIG : packed
  }
  if (entry.method === DMARC_ZIP_DEFLATED) return inflated(packed, DMARC_DEFLATE_FORMAT, budget)
  return DMARC_FILE_ERRORS.ZIP_KIND
}

const textsInZip = async (
  bytes: DmarcFileBytes,
  budget: DmarcBudget,
  depth: number,
): Promise<DmarcTexts> => {
  const entries = zipEntriesOf(bytes)
  if (typeof entries === 'string') return refused(entries)
  const wanted = entries.filter(
    ({ name }) => DMARC_ZIP_REPORT.test(name) && !DMARC_ZIP_HIDDEN.test(name),
  )
  if (wanted.length === 0) return refused(DMARC_FILE_ERRORS.ZIP_WITHOUT)
  const found: DmarcTexts = { texts: [], error: null }
  for (const entry of wanted) {
    if (budget.files <= 0) return { ...found, error: DMARC_FILE_ERRORS.TOO_MANY }
    budget.files -= 1
    const content = await zipContent(bytes, entry, budget)
    const inside =
      typeof content === 'string' ? refused(content) : await textsInFile(content, budget, depth + 1)
    found.texts.push(...inside.texts)
    found.error ??= inside.error
    if (inside.error === DMARC_FILE_ERRORS.UNPACKS_TOO_BIG) return found
  }
  return found
}

const encodingOf = (bytes: DmarcFileBytes): string => {
  const wide = DMARC_WIDE_ENCODINGS.get(((bytes[0] ?? 0) << 8) | (bytes[1] ?? 0))
  if (wide) return wide
  const head = new TextDecoder().decode(bytes.subarray(0, DMARC_ENCODING_REACH))
  return DMARC_ENCODING.exec(head)?.[1] ?? DMARC_PLAIN_ENCODING
}

export const textOfBytes = (bytes: DmarcFileBytes): string => {
  try {
    return new TextDecoder(encodingOf(bytes)).decode(bytes)
  } catch {
    return new TextDecoder().decode(bytes)
  }
}

const headerValue = (head: string[], name: string): string =>
  head.find((line) => line.startsWith(name))?.slice(name.length).trim() ?? ''

export const emailOf = (text: string): DmarcEmail => {
  const email: DmarcEmail = { parts: [], failure: false }
  let head: string[] | null = []
  let part: DmarcEmailPart | null = null
  let at = 0
  while (at <= text.length) {
    const next = text.indexOf('\n', at)
    const end = next === -1 ? text.length : next
    const line = text.slice(at, end).trimEnd()
    at = end + 1
    if (head && line) {
      const folded = line !== line.trimStart() && head.length > 0
      if (folded) head[head.length - 1] += ` ${line.trim().toLowerCase()}`
      else head.push(line.trim().toLowerCase())
    } else if (head) {
      const kind = headerValue(head, DMARC_EMAIL_KIND_HEADER)
      const encoding = headerValue(head, DMARC_EMAIL_ENCODING_HEADER)
      if (kind.startsWith(DMARC_EMAIL_FAILURE)) email.failure = true
      if (kind.startsWith(DMARC_EMAIL_MESSAGE)) {
        head = []
      } else {
        head = null
        part = { kind, encoding, lines: [] }
        email.parts.push(part)
      }
    } else if (line.startsWith(DMARC_EMAIL_BOUNDARY)) {
      head = []
      part = null
    } else {
      part?.lines.push(line)
    }
  }
  return email
}

const unquoted = (text: string): string =>
  text
    .replace(DMARC_QUOTED_BREAK, '')
    .replace(DMARC_QUOTED_BYTE, (_whole, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)))

const emailPartBytes = (part: DmarcEmailPart): DmarcFileBytes | null => {
  const isXml = DMARC_EMAIL_XML.test(part.kind)
  if (part.encoding === DMARC_EMAIL_BASE64) {
    return DMARC_EMAIL_PROSE.test(part.kind) ? null : bytesOfBase64(part.lines.join(''))
  }
  if (!isXml) return null
  const text = part.lines.join('\n')
  return new TextEncoder().encode(part.encoding === DMARC_EMAIL_QUOTED ? unquoted(text) : text)
}

const textsInEmail = async (
  text: string,
  budget: DmarcBudget,
  depth: number,
): Promise<DmarcTexts> => {
  const { parts, failure } = emailOf(text)
  const found: DmarcTexts = { texts: [], error: null }
  for (const part of parts) {
    const bytes = emailPartBytes(part)
    if (!bytes?.length) continue
    if (budget.files <= 0) return { ...found, error: DMARC_FILE_ERRORS.TOO_MANY }
    budget.files -= 1
    const inside = await textsInFile(bytes, budget, depth + 1)
    found.texts.push(...inside.texts)
    if (inside.error !== DMARC_FILE_ERRORS.NOT_A_REPORT) found.error ??= inside.error
  }
  if (found.texts.length > 0 || found.error) return found
  return refused(failure ? DMARC_FILE_ERRORS.FAILURE_REPORT : DMARC_FILE_ERRORS.EMAIL_WITHOUT)
}

const textsInText = async (
  text: string,
  budget: DmarcBudget,
  depth: number,
): Promise<DmarcTexts> => {
  const start = (text.startsWith(XML_BYTE_ORDER_MARK) ? text.slice(1) : text).trimStart()
  if (!start) return refused(DMARC_FILE_ERRORS.EMPTY)
  if (start.startsWith('<')) return { texts: [text], error: null }
  if (DMARC_TLS_REPORT.test(start)) return refused(DMARC_FILE_ERRORS.TLS_REPORT)
  if (DMARC_EMAIL_HEAD.test(start) || start.startsWith(DMARC_EMAIL_MAILBOX_LINE)) {
    return textsInEmail(start, budget, depth)
  }
  return refused(DMARC_FILE_ERRORS.NOT_A_REPORT)
}

const textsInFile = async (
  bytes: DmarcFileBytes,
  budget: DmarcBudget,
  depth = 0,
): Promise<DmarcTexts> => {
  if (bytes.length === 0) return refused(DMARC_FILE_ERRORS.EMPTY)
  if (depth > DMARC_MAX_NESTING) return refused(DMARC_FILE_ERRORS.NOT_A_REPORT)
  if (startsWith(bytes, DMARC_GZIP_MAGIC)) {
    const content = await inflated(bytes, DMARC_GZIP_FORMAT, budget)
    return typeof content === 'string'
      ? refused(content)
      : textsInFile(content, budget, depth + 1)
  }
  if (startsWith(bytes, DMARC_ZIP_MAGIC)) return textsInZip(bytes, budget, depth)
  if (startsWith(bytes, DMARC_ZIP_EMPTY_MAGIC)) return refused(DMARC_FILE_ERRORS.ZIP_WITHOUT)
  return textsInText(textOfBytes(bytes), budget, depth)
}

export const textsInOpened = async (
  bytes: DmarcFileBytes,
  budget: DmarcBudget,
): Promise<DmarcTexts> => {
  if (budget.files <= 0) return refused(DMARC_FILE_ERRORS.TOO_MANY)
  if (bytes.length > budget.bytes) return refused(DMARC_FILE_ERRORS.TOO_BIG)
  budget.files -= 1
  const found = await textsInFile(bytes, budget)
  if (!isPacked(bytes)) budget.bytes -= bytes.length
  return found
}
