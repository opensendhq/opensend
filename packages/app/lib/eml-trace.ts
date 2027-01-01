import {
  EML_BLANKS,
  EML_COUNT,
  EML_HOP_WORDS,
  EML_IP4,
  EML_IP6,
  EML_IP_BREAKS,
  EML_IP_PREFIX,
  EML_LEAVE_ADDRESS,
  EML_MAIL_ADDRESS,
  EML_ONE_CLICK,
  EML_RESULT,
  EML_RESULT_VALUE,
  EML_SEALED_NOTE,
  EML_SEALED_PROTOCOL,
  EML_SECURE_WEB,
  EML_SERVER,
} from '@/constants/eml'
import type {
  EmlClause,
  EmlHeader,
  EmlHop,
  EmlLeave,
  EmlResult,
  EmlResults,
  EmlSignature,
} from '@/types/interfaces/eml'
import { emlAlignment, emlMoment, withoutNotes } from '@/lib/eml-fields'
import { emlOneLine, unquoted } from '@/lib/eml-words'

const topPieces = (text: string, breaks: string): string[] => {
  const pieces: string[] = []
  let start = 0
  let isQuoted = false
  let depth = 0
  for (let at = 0; at < text.length; at += 1) {
    const letter = text[at] ?? ''
    if (letter === '\\') at += 1
    else if (isQuoted) isQuoted = letter !== '"'
    else if (letter === '"' && depth === 0) isQuoted = true
    else if (letter === '(') depth += 1
    else if (letter === ')' && depth > 0) depth -= 1
    else if (depth === 0 && breaks.includes(letter)) {
      pieces.push(text.slice(start, at))
      start = at + 1
    }
  }
  return [...pieces, text.slice(start)]
}

const notesOf = (text: string): string[] => {
  const notes: string[] = []
  let depth = 0
  let start = 0
  for (let at = 0; at < text.length; at += 1) {
    const letter = text[at]
    if (letter === '\\') at += 1
    else if (letter === '(') {
      depth += 1
      if (depth === 1) start = at + 1
    } else if (letter === ')' && depth > 0) {
      depth -= 1
      if (depth === 0) notes.push(emlOneLine(text.slice(start, at)))
    }
  }
  return notes
}

const clausesOf = (text: string): Map<string, EmlClause> => {
  const clauses = new Map<string, EmlClause>()
  let clause: EmlClause | null = null
  for (const word of topPieces(text, ' \t').filter(Boolean)) {
    const plain = withoutNotes(word)
    const key = plain.toLowerCase()
    if (EML_HOP_WORDS.has(key) && !clauses.has(key)) {
      clause = { words: [], notes: [] }
      clauses.set(key, clause)
      continue
    }
    if (plain) clause?.words.push(plain)
    clause?.notes.push(...notesOf(word))
  }
  return clauses
}

const addressIn = (texts: string[]): string =>
  texts
    .flatMap((text) => text.split(EML_IP_BREAKS))
    .map((word) => word.replace(EML_IP_PREFIX, ''))
    .find((word) => EML_IP4.test(word) || EML_IP6.test(word)) ?? ''

const hopOf = (value: string, index: number): EmlHop => {
  const pieces = topPieces(value, ';')
  const moment = pieces.length > 1 ? emlMoment(pieces.at(-1) ?? '') : null
  const clauses = clausesOf(pieces.slice(0, Math.max(1, pieces.length - 1)).join(';'))
  const from = clauses.get('from')
  const how = clauses.get('with')
  const protocol = how?.words.join(' ') ?? ''
  return {
    id: String(index),
    from: from?.words[0] ?? '',
    ip: addressIn([...(from?.notes ?? []), ...(from?.words ?? [])]),
    by: clauses.get('by')?.words[0] ?? '',
    protocol,
    isSealed:
      EML_SEALED_PROTOCOL.test(protocol) ||
      [...clauses.values()].some(({ notes, words }) =>
        [...notes, ...words].some((text) => EML_SEALED_NOTE.test(text)),
      ),
    moment,
    took: null,
  }
}

export const emlHops = (values: string[]): EmlHop[] => {
  let last: number | null = null
  return values.toReversed().map((value, index) => {
    const hop = hopOf(emlOneLine(value), index + 1)
    const took = hop.moment && last !== null ? (hop.moment.at - last) / 1000 : null
    last = hop.moment?.at ?? last
    return { ...hop, took }
  })
}

const resultOf = (written: string): EmlResult | null => {
  const plain = withoutNotes(written).trim()
  const found = EML_RESULT.exec(plain)
  if (!found) return null
  const [whole, method = '', result = ''] = found
  const values = new Map<string, string>()
  for (const [, name = '', value = ''] of plain.slice(whole.length).matchAll(EML_RESULT_VALUE)) {
    const key = name.toLowerCase()
    if (!values.has(key)) values.set(key, unquoted(value))
  }
  return {
    method: method.toLowerCase(),
    result: result.toLowerCase(),
    notes: notesOf(written),
    values,
  }
}

export const emlResults = (value: string): EmlResults => {
  const pieces = topPieces(emlOneLine(value), ';')
  const first = EML_SERVER.exec(withoutNotes(pieces[0] ?? '').trim())
  return {
    server: first ? unquoted(first[1] ?? '') : '',
    results: pieces.slice(first ? 1 : 0).flatMap((piece) => resultOf(piece) ?? []),
  }
}

const tagsOf = (value: string): Map<string, string> => {
  const tags = new Map<string, string>()
  for (const piece of value.split(';')) {
    const middle = piece.indexOf('=')
    const name = piece.slice(0, Math.max(0, middle)).trim().toLowerCase()
    if (name && !tags.has(name)) tags.set(name, piece.slice(middle + 1).replace(EML_BLANKS, ''))
  }
  return tags
}

export const emlSignature = (value: string, from: string): EmlSignature | null => {
  const tags = tagsOf(value)
  const domain = (tags.get('d') ?? '').toLowerCase()
  const length = tags.get('l') ?? ''
  return domain
    ? {
        domain,
        selector: tags.get('s') ?? '',
        algorithm: (tags.get('a') ?? '').toLowerCase(),
        canon: (tags.get('c') ?? '').toLowerCase(),
        hash: tags.get('bh') ?? '',
        length: EML_COUNT.test(length) ? Number(length) : null,
        covers: (tags.get('h') ?? '').toLowerCase().split(':'),
        alignment: emlAlignment(from, domain),
      }
    : null
}

const valueOf = (headers: EmlHeader[], wanted: string): string | null =>
  headers.find(({ key }) => key === wanted)?.value ?? null

export const emlLeave = (headers: EmlHeader[]): EmlLeave | null => {
  const written = valueOf(headers, 'list-unsubscribe')
  const post = valueOf(headers, 'list-unsubscribe-post')
  if (written === null && post === null) return null
  const addresses = [...(written ?? '').matchAll(EML_LEAVE_ADDRESS)].map(([, address = '']) =>
    address.replace(EML_BLANKS, ''),
  )
  return {
    web: addresses.filter((address) => EML_SECURE_WEB.test(address)),
    mail: addresses.filter((address) => EML_MAIL_ADDRESS.test(address)),
    isOneClick: (post ?? '').replace(EML_BLANKS, '').toLowerCase() === EML_ONE_CLICK,
  }
}
