import { DASHBOARD_HEX_RADIX } from '#api/constants/dashboard'
import { DASHBOARD_EMAIL_THREAD_HEADERS } from '#api/constants/dashboard-emails'
import { DASHBOARD_INBOUND_TYPE_FALLBACK } from '#api/constants/dashboard-inbound'
import { DASHBOARD_MIME_SPACE, DASHBOARD_MIME_TAB } from '#api/constants/dashboard-mime'
import {
  DASHBOARD_FILE_TYPES,
  DASHBOARD_RAW_ALTERNATIVE,
  DASHBOARD_RAW_ASCII,
  DASHBOARD_RAW_ATOMS,
  DASHBOARD_RAW_BASE64_GROUP,
  DASHBOARD_RAW_BASE64_LINES,
  DASHBOARD_RAW_BOUNDARY,
  DASHBOARD_RAW_DELETE,
  DASHBOARD_RAW_EQUALS,
  DASHBOARD_RAW_EXTENSION,
  DASHBOARD_RAW_LINE,
  DASHBOARD_RAW_LINE_BREAKS,
  DASHBOARD_RAW_LINE_END,
  DASHBOARD_RAW_MAX_BYTES,
  DASHBOARD_RAW_MIXED,
  DASHBOARD_RAW_NAMED,
  DASHBOARD_RAW_OWN_HEADERS,
  DASHBOARD_RAW_OWN_PREFIXES,
  DASHBOARD_RAW_PLAIN,
  DASHBOARD_RAW_QUOTED,
  DASHBOARD_RAW_RELATED,
  DASHBOARD_RAW_TYPE_SHAPE,
  DASHBOARD_RAW_UNQUOTED,
  DASHBOARD_RAW_VALUE_KEPT,
  DASHBOARD_RAW_VALUE_PIECES,
  DASHBOARD_RAW_WHOLE_TYPES,
  DASHBOARD_RAW_WORD_BYTES,
  DASHBOARD_RAW_WORD_END,
  DASHBOARD_RAW_WORD_START,
} from '#api/constants/dashboard-raw'
import { base64Of } from '#api/lib/dashboard/base64'
import { isContentId } from '#api/lib/dashboard/content-ids'
import { oneLine } from '#api/lib/dashboard/mail-text'
import type { DashboardEmailFile, DashboardOutgoing } from '#api/types/interfaces/dashboard'
import type { DashboardRawPart } from '#api/types/interfaces/dashboard-raw'

const encoder = new TextEncoder()

const encodedWords = (text: string): string => {
  const words: string[] = []
  let held: number[] = []
  const closed = (): void => {
    if (held.length === 0) return
    const word = base64Of(Uint8Array.from(held))
    words.push(`${DASHBOARD_RAW_WORD_START}${word}${DASHBOARD_RAW_WORD_END}`)
    held = []
  }
  for (const letter of text) {
    const bytes = encoder.encode(letter)
    if (held.length + bytes.length > DASHBOARD_RAW_WORD_BYTES) closed()
    held.push(...bytes)
  }
  closed()
  return words.join(' ')
}

const isPlain = (text: string): boolean =>
  DASHBOARD_RAW_PLAIN.test(text) && !text.includes(DASHBOARD_RAW_WORD_START.slice(0, 2))

const wordsOf = (text: string): string => {
  const line = oneLine(text)
  return isPlain(line) ? line : encodedWords(line)
}

const folded = (name: string, value: string): string => {
  const lines: string[] = []
  let line = `${name}:`
  for (const word of value.split(' ')) {
    if (!word) continue
    if (line.length + 1 + word.length > DASHBOARD_RAW_LINE && line !== `${name}:`) {
      lines.push(line)
      line = ''
    }
    line = `${line} ${word}`
  }
  return [...lines, line].join(DASHBOARD_RAW_LINE_END)
}

const nameOf = (given: string): string => {
  const text = given.trim()
  const quoted = text.length > 1 && text.startsWith('"') && text.endsWith('"')
  const name = oneLine(quoted ? text.slice(1, -1).replace(DASHBOARD_RAW_UNQUOTED, '$1') : text)
  if (!name) return ''
  if (!isPlain(name)) return encodedWords(name)
  return DASHBOARD_RAW_ATOMS.test(name) ? name : `"${name.replace(DASHBOARD_RAW_QUOTED, '\\$&')}"`
}

const mailboxOf = (person: string): string => {
  const [, given = '', address = ''] = DASHBOARD_RAW_NAMED.exec(person.trim()) ?? []
  if (!address) return oneLine(person)
  const name = nameOf(given)
  return name ? `${name} <${address.trim()}>` : address.trim()
}

const mailboxesOf = (people: readonly string[]): string => people.map(mailboxOf).join(', ')

const hexOf = (byte: number): string =>
  `=${byte.toString(DASHBOARD_HEX_RADIX).toUpperCase().padStart(2, '0')}`

const quotedLine = (line: string): string => {
  const bytes = encoder.encode(line)
  const lines: string[] = []
  let held = ''
  for (let at = 0; at < bytes.length; at += 1) {
    const byte = bytes[at] ?? 0
    const blank = byte === DASHBOARD_MIME_SPACE || byte === DASHBOARD_MIME_TAB
    const last = at === bytes.length - 1
    const literal = blank
      ? !last
      : byte > DASHBOARD_MIME_SPACE &&
        byte < DASHBOARD_RAW_DELETE &&
        byte !== DASHBOARD_RAW_EQUALS
    const piece = literal ? String.fromCharCode(byte) : hexOf(byte)
    if (held.length + piece.length > DASHBOARD_RAW_LINE - (last ? 0 : 1)) {
      lines.push(`${held}=`)
      held = ''
    }
    held += piece
  }
  return [...lines, held].join(DASHBOARD_RAW_LINE_END)
}

const quotedPrintable = (text: string): string =>
  text.split(DASHBOARD_RAW_LINE_BREAKS).map(quotedLine).join(DASHBOARD_RAW_LINE_END)

const partOf = (headers: string[], body: string): DashboardRawPart => ({ headers, body })

const textPart = (type: string, text: string): DashboardRawPart =>
  partOf(
    [`Content-Type: ${type}; charset=utf-8`, 'Content-Transfer-Encoding: quoted-printable'],
    quotedPrintable(text),
  )

const wrappedPart = (kind: string, boundary: string, parts: DashboardRawPart[]): DashboardRawPart =>
  partOf(
    [`Content-Type: multipart/${kind};${DASHBOARD_RAW_LINE_END} boundary="${boundary}"`],
    [
      ...parts.map(({ headers, body }) =>
        [`--${boundary}`, ...headers, '', body].join(DASHBOARD_RAW_LINE_END),
      ),
      `--${boundary}--`,
      '',
    ].join(DASHBOARD_RAW_LINE_END),
  )

const valueOf = (name: string, text: string): string[] => {
  if (isPlain(text)) return [`${name}="${text.replace(DASHBOARD_RAW_QUOTED, '\\$&')}"`]
  const encoded = encodeURIComponent(text.toWellFormed()).replace(
    DASHBOARD_RAW_VALUE_KEPT,
    (letter) => `%${letter.charCodeAt(0).toString(DASHBOARD_HEX_RADIX).toUpperCase()}`,
  )
  const pieces = encoded.match(DASHBOARD_RAW_VALUE_PIECES) ?? []
  if (pieces.length < 2) return [`${name}*=UTF-8''${encoded}`]
  return pieces.map((piece, index) => `${name}*${index}*=${index === 0 ? "UTF-8''" : ''}${piece}`)
}

const typeOf = ({ filename, contentType }: DashboardEmailFile): string => {
  const [given = ''] = (contentType ?? '').split(';')
  const extension = DASHBOARD_RAW_EXTENSION.exec(filename)?.[1]?.toLowerCase() ?? ''
  const type = given.trim() || DASHBOARD_FILE_TYPES[extension] || ''
  return DASHBOARD_RAW_TYPE_SHAPE.test(type) && !DASHBOARD_RAW_WHOLE_TYPES.test(type)
    ? type
    : DASHBOARD_INBOUND_TYPE_FALLBACK
}

const headerOf = (name: string, value: string, more: string[]): string =>
  [`${name}: ${value}`, ...more].join(`;${DASHBOARD_RAW_LINE_END} `)

const shownInPlace = ({ contentId }: DashboardEmailFile): boolean =>
  contentId !== undefined && isContentId(contentId)

const filePart = (file: DashboardEmailFile): DashboardRawPart => {
  const filename = oneLine(file.filename)
  const content = (file.content ?? '').replaceAll('=', '')
  const whole = content.padEnd(
    Math.ceil(content.length / DASHBOARD_RAW_BASE64_GROUP) * DASHBOARD_RAW_BASE64_GROUP,
    '=',
  )
  const plain = isPlain(filename)
  return partOf(
    [
      headerOf('Content-Type', typeOf(file), [
        plain ? (valueOf('name', filename)[0] ?? '') : `name="${encodedWords(filename)}"`,
      ]),
      'Content-Transfer-Encoding: base64',
      headerOf(
        'Content-Disposition',
        shownInPlace(file) ? 'inline' : 'attachment',
        valueOf('filename', filename),
      ),
      ...(shownInPlace(file) ? [`Content-ID: <${file.contentId}>`] : []),
    ],
    (whole.match(DASHBOARD_RAW_BASE64_LINES) ?? []).join(DASHBOARD_RAW_LINE_END),
  )
}

const bodyOf = ({ email, files }: DashboardOutgoing): DashboardRawPart => {
  const boundary = (kind: string): string => `${DASHBOARD_RAW_BOUNDARY}${email.id}_${kind}`
  const written = [
    ...(email.text || !email.html ? [textPart('text/plain', email.text ?? '')] : []),
    ...(email.html ? [textPart('text/html', email.html)] : []),
  ]
  const [only] = written
  const letter =
    written.length === 1 && only
      ? only
      : wrappedPart(DASHBOARD_RAW_ALTERNATIVE, boundary(DASHBOARD_RAW_ALTERNATIVE), written)
  const shown = email.html ? files.filter(shownInPlace) : []
  const added = files.filter((file) => !shown.includes(file))
  const related =
    shown.length > 0
      ? wrappedPart(DASHBOARD_RAW_RELATED, boundary(DASHBOARD_RAW_RELATED), [
          letter,
          ...shown.map(filePart),
        ])
      : letter
  return added.length > 0
    ? wrappedPart(DASHBOARD_RAW_MIXED, boundary(DASHBOARD_RAW_MIXED), [
        related,
        ...added.map(filePart),
      ])
    : related
}

const headersOf = ({ email, headers }: DashboardOutgoing): [string, string][] =>
  Object.entries({ ...email.headers, ...headers })

const isOwn = (name: string): boolean =>
  DASHBOARD_RAW_OWN_HEADERS.includes(name) ||
  DASHBOARD_RAW_OWN_PREFIXES.some((prefix) => name.startsWith(prefix))

export const joinsThread = (letter: DashboardOutgoing): boolean =>
  headersOf(letter).some(([name]) => DASHBOARD_EMAIL_THREAD_HEADERS.includes(name.toLowerCase()))

export const rawLetterOf = (letter: DashboardOutgoing): string | null => {
  const { email, files } = letter
  const extra = headersOf(letter)
  if (extra.some(([name]) => isOwn(name.toLowerCase()))) return null
  if (files.some((file) => !file.content)) return null
  const weight = files.reduce((sum, file) => sum + (file.content?.length ?? 0), 0)
  if (weight > DASHBOARD_RAW_MAX_BYTES) return null
  const { headers, body } = bodyOf(letter)
  const message = [
    folded('From', mailboxOf(email.from)),
    folded('To', mailboxesOf(email.to)),
    ...(email.cc.length > 0 ? [folded('Cc', mailboxesOf(email.cc))] : []),
    ...(email.replyTo ? [folded('Reply-To', mailboxOf(email.replyTo))] : []),
    folded('Subject', wordsOf(email.subject)),
    ...extra.map(([name, value]) => folded(name, wordsOf(value))),
    'MIME-Version: 1.0',
    ...headers,
    '',
    body,
  ].join(DASHBOARD_RAW_LINE_END)
  const fits = message.length <= DASHBOARD_RAW_MAX_BYTES && DASHBOARD_RAW_ASCII.test(message)
  return fits ? btoa(message) : null
}
