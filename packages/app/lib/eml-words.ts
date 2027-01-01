import {
  EML_BLANK,
  EML_BLANKS,
  EML_ENCODED_MARK,
  EML_ENCODED_WORD,
  EML_EXTENDED_VALUE,
  EML_HIDDEN_LETTERS,
  EML_PARAMS_MOST,
  EML_PARAM_NAME,
  EML_QUOTED_PAIR,
} from '@/constants/eml'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import type { EmlField, EmlPiece } from '@/types/interfaces/eml'
import { base64Bytes, quotedBytes } from '@/lib/eml-bytes'
import { guessedText, textIn } from '@/lib/text-bytes'
import { bytesOfText } from '@/lib/site-tool-bytes'

export const joinedBytes = (pieces: SiteToolBytes[]): SiteToolBytes => {
  const whole = new Uint8Array(pieces.reduce((size, piece) => size + piece.length, 0))
  let at = 0
  for (const piece of pieces) {
    whole.set(piece, at)
    at += piece.length
  }
  return whole
}

const pieceText = ({ charset, bytes }: EmlPiece): string => {
  const whole = joinedBytes(bytes)
  return textIn(whole, charset) ?? guessedText(whole)
}

const wordBytes = (kind: string, text: string): SiteToolBytes =>
  kind.toLowerCase() === 'b'
    ? base64Bytes(bytesOfText(text))
    : quotedBytes(bytesOfText(text.replaceAll('_', '=20')))

export const emlDecoded = (text: string): string => {
  if (!text.includes(EML_ENCODED_MARK)) return text
  const out: string[] = []
  let piece: EmlPiece | null = null
  let done = 0
  for (const match of text.matchAll(EML_ENCODED_WORD)) {
    const [whole, written = '', kind = '', body = ''] = match
    const between = text.slice(done, match.index)
    const charset = written.toLowerCase()
    const follows = piece !== null && EML_BLANK.test(between)
    if (piece && !(follows && piece.charset === charset)) {
      out.push(pieceText(piece))
      piece = null
    }
    if (!follows) out.push(between)
    piece ??= { charset, bytes: [] }
    piece.bytes.push(wordBytes(kind, body))
    done = match.index + whole.length
  }
  if (piece) out.push(pieceText(piece))
  out.push(text.slice(done))
  return out.join('')
}

export const emlOneLine = (text: string): string =>
  text.replace(EML_HIDDEN_LETTERS, '').replace(EML_BLANKS, ' ').trim()

export const emlLine = (text: string): string => emlOneLine(emlDecoded(text))

const splitParams = (text: string): string[] => {
  const pieces: string[] = []
  let letters: string[] = []
  let isQuoted = false
  let notes = 0
  for (let at = 0; at < text.length; at += 1) {
    const letter = text[at] ?? ''
    if (letter === '\\' && (isQuoted || notes > 0)) {
      if (notes === 0) letters.push(letter, text[at + 1] ?? '')
      at += 1
    } else if (isQuoted) {
      if (letter === '"') isQuoted = false
      letters.push(letter)
    } else if (letter === '(') {
      notes += 1
    } else if (letter === ')' && notes > 0) {
      notes -= 1
    } else if (notes > 0) {
      continue
    } else if (letter === ';') {
      pieces.push(letters.join(''))
      letters = []
    } else {
      if (letter === '"') isQuoted = true
      letters.push(letter)
    }
  }
  return [...pieces, letters.join('')]
}

export const unquoted = (written: string): string => {
  const text = written.trim()
  if (!text.startsWith('"')) return text
  const inside = text.endsWith('"') && text.length > 1 ? text.slice(1, -1) : text.slice(1)
  return inside.replaceAll(EML_QUOTED_PAIR, '$1')
}

const percentBytes = (text: string): SiteToolBytes =>
  quotedBytes(bytesOfText(text.replaceAll('=', '=3D').replaceAll('%', '=')))

const continued = (pieces: Map<number, EmlPiece>): string => {
  const ordered = [...pieces].toSorted(([a], [b]) => a - b).map(([, piece]) => piece)
  const charset = ordered[0]?.charset ?? ''
  return pieceText({ charset, bytes: ordered.flatMap(({ bytes }) => bytes) })
}

export const emlField = (written: string): EmlField => {
  const [value = '', ...rest] = splitParams(written)
  const plain = new Map<string, string>()
  const parts = new Map<string, Map<number, EmlPiece>>()
  for (const param of rest.slice(0, EML_PARAMS_MOST)) {
    const middle = param.indexOf('=')
    const named =
      middle > 0 ? EML_PARAM_NAME.exec(param.slice(0, middle).trim().toLowerCase()) : null
    if (!named) continue
    const [, name = '', index, extended] = named
    const text = unquoted(param.slice(middle + 1))
    if (!index && !extended) {
      if (!plain.has(name)) plain.set(name, emlDecoded(text))
      continue
    }
    const at = Number(index ?? 0)
    const start = extended && at === 0 ? EML_EXTENDED_VALUE.exec(text) : null
    const body = start ? text.slice(start[0].length) : text
    const pieces = parts.get(name) ?? new Map<number, EmlPiece>()
    if (!pieces.has(at)) {
      pieces.set(at, {
        charset: start?.[1] ?? '',
        bytes: [extended ? percentBytes(body) : bytesOfText(body)],
      })
    }
    parts.set(name, pieces)
  }
  return {
    value: value.trim(),
    params: new Map([
      ...plain,
      ...[...parts].map(([name, all]): [string, string] => [name, continued(all)]),
    ]),
  }
}
