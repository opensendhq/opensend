import {
  DASHBOARD_REFERENCES_HEADER,
  DASHBOARD_REPLY_HEADER,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_AUTO_REPLIED,
  DASHBOARD_AUTO_SUBMITTED_HEADER,
  DASHBOARD_AUTO_WRITTEN,
  DASHBOARD_CC_HEADER,
  DASHBOARD_HEADER_ADDRESSES_MAX,
  DASHBOARD_HEADER_ANSWERS_CHARS,
  DASHBOARD_HEADER_ANSWERS_MAX,
  DASHBOARD_HEADER_PEOPLE_CHARS,
  DASHBOARD_PRECEDENCE_BULK,
  DASHBOARD_PRECEDENCE_HEADER,
  DASHBOARD_REPLY_TO_HEADER,
  DASHBOARD_TO_HEADER,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_ENCODED_BASE64,
  DASHBOARD_ENCODED_BLANK,
  DASHBOARD_ENCODED_BYTE,
  DASHBOARD_ENCODED_JOIN,
  DASHBOARD_ENCODED_WORD,
  DASHBOARD_HEADER_FOLD,
  DASHBOARD_HEADER_LINES,
  DASHBOARD_PERSON_NAME_DROPPED,
  DASHBOARD_PERSON_NAME_MAX,
} from '#api/constants/dashboard-mail-text'
import {
  DASHBOARD_MIME_CR,
  DASHBOARD_MIME_HEADER_SEPARATOR,
  DASHBOARD_MIME_LF,
} from '#api/constants/dashboard-mime'
import { EMAIL_ADDRESS_MAX, EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { peopleWithin } from '#api/lib/dashboard/mail-address'
import { cutText, messageIdsIn, oneLine } from '#api/lib/dashboard/mail-text'
import type { DashboardMailHeaders } from '#api/types/interfaces/dashboard-inboxes'

const bytesOfWord = (kind: string, text: string): Uint8Array => {
  if (kind.toLowerCase() === DASHBOARD_ENCODED_BASE64) {
    return Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0))
  }
  const plain = text
    .replace(DASHBOARD_ENCODED_BLANK, ' ')
    .replace(DASHBOARD_ENCODED_BYTE, (_: string, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    )
  return Uint8Array.from(plain, (letter) => letter.charCodeAt(0))
}

export const wordsDecoded = (text: string): string =>
  text
    .replace(DASHBOARD_ENCODED_JOIN, '$1')
    .replace(DASHBOARD_ENCODED_WORD, (whole: string, charset: string, kind: string, word: string) => {
      try {
        return new TextDecoder(charset).decode(bytesOfWord(kind, word))
      } catch {
        return whole
      }
    })

const personOf = (piece: string): string | null => {
  const open = piece.lastIndexOf('<')
  const close = open < 0 ? -1 : piece.indexOf('>', open)
  const address = (open < 0 ? piece : piece.slice(open + 1, close < 0 ? undefined : close))
    .trim()
    .toLowerCase()
  if (address.length > EMAIL_ADDRESS_MAX || !EMAIL_ADDRESS_SHAPE.test(address)) return null
  const name = open < 0 ? '' : personNameOf(piece.slice(0, open))
  return name && name.toLowerCase() !== address ? `${name} <${address}>` : address
}

export const personNameOf = (given: string): string =>
  cutText(
    oneLine(wordsDecoded(given).replace(DASHBOARD_PERSON_NAME_DROPPED, ' ')),
    DASHBOARD_PERSON_NAME_MAX,
  )

export const peopleIn = (header: string): string[] => {
  const people: string[] = []
  let piece: string[] = []
  let quoted = false
  let escaped = false
  let angled = false
  let depth = 0
  const ended = (): void => {
    const person = personOf(piece.join(''))
    if (person) people.push(person)
    piece = []
    angled = false
  }
  for (const letter of header) {
    if (people.length >= DASHBOARD_HEADER_ADDRESSES_MAX) break
    if (escaped) {
      if (depth === 0) piece.push(letter)
      escaped = false
    } else if (letter === '\\' && (quoted || depth > 0)) escaped = true
    else if (letter === '"' && depth === 0) quoted = !quoted
    else if (quoted) piece.push(letter)
    else if (letter === '(') depth += 1
    else if (letter === ')' && depth > 0) depth -= 1
    else if (depth > 0) continue
    else if (letter === '<' || letter === '>') {
      angled = letter === '<'
      piece.push(letter)
    } else if (letter === ',' || letter === ';') {
      if (!angled) ended()
    } else if (letter === ':' && !angled) piece = []
    else piece.push(letter)
  }
  ended()
  return [...new Set(people)]
}

const blockIn = (bytes: Uint8Array, from: number, to: number): number => {
  for (let at = from; at < to; at += 1) {
    if (bytes[at] !== DASHBOARD_MIME_LF) continue
    const next = bytes[at + 1] === DASHBOARD_MIME_CR ? at + 2 : at + 1
    if (next < to && bytes[next] === DASHBOARD_MIME_LF) return at
  }
  return -1
}

const blockRead = async (
  body: ReadableStream<Uint8Array>,
  limit: number,
): Promise<string | null> => {
  const reader = body.getReader()
  const held = new Uint8Array(limit)
  let read = 0
  try {
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      const taken = part.value.subarray(0, limit - read)
      held.set(taken, read)
      const from = Math.max(0, read - 2)
      read += taken.byteLength
      const end = blockIn(held, from, read)
      if (end >= 0 || read >= limit) {
        await reader.cancel().catch(() => undefined)
        return new TextDecoder().decode(held.subarray(0, end < 0 ? read : end))
      }
    }
  } catch {
    await reader.cancel().catch(() => undefined)
    return null
  }
  return new TextDecoder().decode(held.subarray(0, read))
}

const fieldsIn = (block: string): Map<string, string> => {
  const lines: string[] = []
  for (const line of block.split(DASHBOARD_HEADER_LINES)) {
    if (lines.length > 0 && DASHBOARD_HEADER_FOLD.test(line)) lines[lines.length - 1] += line
    else lines.push(line)
  }
  const fields = new Map<string, string>()
  for (const line of lines) {
    const at = line.indexOf(DASHBOARD_MIME_HEADER_SEPARATOR)
    const name = at < 0 ? '' : line.slice(0, at).trim().toLowerCase()
    if (name && !fields.has(name)) fields.set(name, line.slice(at + 1).trim())
  }
  return fields
}

const isAutomatic = (
  valueOf: (name: string) => string,
  replyTo: readonly string[],
): boolean => {
  const submitted = valueOf(DASHBOARD_AUTO_SUBMITTED_HEADER)
  const written = DASHBOARD_AUTO_WRITTEN.test(submitted) && replyTo.length === 0
  return (
    written ||
    DASHBOARD_AUTO_REPLIED.test(submitted) ||
    DASHBOARD_PRECEDENCE_BULK.test(valueOf(DASHBOARD_PRECEDENCE_HEADER))
  )
}

export const headersFrom = (
  fieldOf: (name: string) => string | undefined,
): DashboardMailHeaders => {
  const valueOf = (name: string): string => fieldOf(name.toLowerCase())?.trim() ?? ''
  const replyTo = peopleWithin(
    peopleIn(valueOf(DASHBOARD_REPLY_TO_HEADER)).slice(0, DASHBOARD_HEADER_ANSWERS_MAX),
    DASHBOARD_HEADER_ANSWERS_CHARS,
  )
  return {
    references: messageIdsIn(
      `${valueOf(DASHBOARD_REFERENCES_HEADER)} ${valueOf(DASHBOARD_REPLY_HEADER)}`,
    ),
    replyTo,
    to: peopleWithin(peopleIn(valueOf(DASHBOARD_TO_HEADER)), DASHBOARD_HEADER_PEOPLE_CHARS),
    cc: peopleWithin(peopleIn(valueOf(DASHBOARD_CC_HEADER)), DASHBOARD_HEADER_PEOPLE_CHARS),
    automatic: isAutomatic(valueOf, replyTo),
  }
}

export const headersIn = (block: string): DashboardMailHeaders => {
  const fields = fieldsIn(block)
  return headersFrom((name) => fields.get(name))
}

export const mailHeadersOf = async (
  body: ReadableStream<Uint8Array>,
  limit: number,
): Promise<DashboardMailHeaders | null> => {
  const block = await blockRead(body, limit)
  return block === null ? null : headersIn(block)
}
