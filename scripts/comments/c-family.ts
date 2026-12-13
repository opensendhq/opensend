import {
  HIGH_SURROGATE_FROM,
  HIGH_SURROGATE_TO,
  LEGAL_NOTICE,
  RAW_STRING_MIN_QUOTES,
  TEXT_BLOCK_DELIMITER,
  WORD_CHARACTER,
} from '@/comments/constants'
import { withoutLegalNotices } from '@/comments/hash'
import type { CFamilyScan, CFamilySyntax, CommentEdit } from '@/comments/types'

function runOf(source: string, index: number, character: string) {
  let end = index
  while (source[end] === character) end += 1
  return end - index
}

function lineEndOf(source: string, index: number) {
  const newline = source.indexOf('\n', index)
  return newline === -1 ? source.length : newline
}

function skipCharacter(source: string, start: number) {
  let index = start + 1
  while (index < source.length) {
    if (source[index] === '\\') index += 2
    else if (source[index] === "'" || source[index] === '\n') return index + 1
    else index += 1
  }
  return source.length
}

function skipQuote(source: string, start: number, lifetimes: boolean) {
  if (!lifetimes) return skipCharacter(source, start)
  const next = source.charCodeAt(start + 1)
  const wide = next >= HIGH_SURROGATE_FROM && next <= HIGH_SURROGATE_TO
  const closed = source[start + (wide ? 3 : 2)] === "'"
  return source[start + 1] === '\\' || closed ? skipCharacter(source, start) : start + 1
}

function hashRawEnd(source: string, index: number) {
  const before = source[index - 1] ?? ''
  const earlier = source[index - 2] ?? ''
  const prefixed = before === 'b' || before === 'c'
  const starts = !WORD_CHARACTER.test(before) || (prefixed && !WORD_CHARACTER.test(earlier))
  const hashes = runOf(source, index + 1, '#')
  if (!starts || source[index + 1 + hashes] !== '"') return -1
  const closer = `"${'#'.repeat(hashes)}`
  const close = source.indexOf(closer, index + 2 + hashes)
  return close === -1 ? source.length : close + closer.length
}

function blockEndOf(source: string, start: number, nested: boolean) {
  if (!nested) {
    const close = source.indexOf('*/', start + 2)
    return close === -1 ? source.length : close + 2
  }
  let depth = 1
  let index = start + 2
  while (index < source.length && depth > 0) {
    if (source.startsWith('/*', index)) {
      depth += 1
      index += 2
    } else if (source.startsWith('*/', index)) {
      depth -= 1
      index += 2
    } else index += 1
  }
  return index
}

function skipBacktick(source: string, start: number) {
  const close = source.indexOf('`', start + 1)
  return close === -1 ? source.length : close + 1
}

function skipHole(scan: CFamilyScan, index: number, holeBraces: number, literalPairs: boolean) {
  const braces = runOf(scan.source, index, '{')
  if (holeBraces === 0) return index + braces
  if (literalPairs) {
    if (braces >= 2) return index + 2
    return scanCode(scan, index + 1, 1)
  }
  if (braces < holeBraces) return index + braces
  return scanCode(scan, index + braces, holeBraces)
}

function skipRegular(scan: CFamilyScan, start: number, holeBraces: number) {
  const { source } = scan
  let index = start + 1
  while (index < source.length) {
    const character = source[index]
    if (character === '\\') index += 2
    else if (character === '"') return index + 1
    else if (character === '\n' && !scan.syntax.multilineStrings) return index + 1
    else if (character === '{') index = skipHole(scan, index, holeBraces, true)
    else index += 1
  }
  return source.length
}

function skipVerbatim(scan: CFamilyScan, start: number, holeBraces: number) {
  const { source } = scan
  let index = start + 1
  while (index < source.length) {
    const character = source[index]
    if (character === '"' && source[index + 1] === '"') index += 2
    else if (character === '"') return index + 1
    else if (character === '{') index = skipHole(scan, index, holeBraces, true)
    else index += 1
  }
  return source.length
}

function skipRaw(scan: CFamilyScan, start: number, quotes: number, holeBraces: number) {
  const { source } = scan
  let index = start + quotes
  while (index < source.length) {
    const character = source[index]
    if (character === '"') {
      const run = runOf(source, index, '"')
      if (run >= quotes) return index + run
      index += run
    } else if (character === '{') index = skipHole(scan, index, holeBraces, false)
    else index += 1
  }
  return source.length
}

function skipTextBlock(source: string, start: number) {
  let index = start + TEXT_BLOCK_DELIMITER.length
  while (index < source.length) {
    if (source[index] === '\\') index += 2
    else if (source.startsWith(TEXT_BLOCK_DELIMITER, index)) return index + TEXT_BLOCK_DELIMITER.length
    else index += 1
  }
  return source.length
}

function skipString(scan: CFamilyScan, start: number) {
  const { source, syntax } = scan
  const quotes = runOf(source, start, '"')
  let dollars = 0
  let isVerbatim = false
  let back = start - 1
  while (syntax.prefixedStrings && (source[back] === '$' || source[back] === '@')) {
    if (source[back] === '$') dollars += 1
    else isVerbatim = true
    back -= 1
  }
  if (syntax.textBlocks && quotes >= RAW_STRING_MIN_QUOTES) return skipTextBlock(source, start)
  if (syntax.rawStrings && quotes >= RAW_STRING_MIN_QUOTES) {
    return skipRaw(scan, start, quotes, dollars)
  }
  if (isVerbatim) return skipVerbatim(scan, start, dollars)
  return skipRegular(scan, start, dollars)
}

function isKeptLine(syntax: CFamilySyntax, comment: string) {
  return syntax.keptLines.some((pattern) => pattern.test(comment))
}

function scanCode(scan: CFamilyScan, from: number, closingBraces: number): number {
  const { source, syntax, edits } = scan
  let index = from
  let depth = 0
  let keepsRun = false
  while (index < source.length) {
    const character = source[index]
    if (source.startsWith('//', index)) {
      const end = lineEndOf(source, index)
      const comment = source.slice(index, end).trimEnd()
      if (!keepsRun && !isKeptLine(syntax, comment)) edits.push({ start: index, end: index + comment.length })
      if (syntax.keptRunOpener?.test(comment)) keepsRun = true
      index = end
      continue
    }
    if (source.startsWith('/*', index)) {
      const end = blockEndOf(source, index, syntax.nestedBlocks === true)
      if (!LEGAL_NOTICE.test(source.slice(index, end))) edits.push({ start: index, end })
      keepsRun = false
      index = end
      continue
    }
    if (character.trim() !== '') keepsRun = false
    const rawEnd = syntax.hashRawStrings && character === 'r' ? hashRawEnd(source, index) : -1
    if (rawEnd !== -1) index = rawEnd
    else if (character === '"') index = skipString(scan, index)
    else if (character === "'") index = skipQuote(source, index, syntax.lifetimes === true)
    else if (character === '`' && syntax.backtickStrings) index = skipBacktick(source, index)
    else if (closingBraces > 0 && character === '{') {
      depth += 1
      index += 1
    } else if (closingBraces > 0 && character === '}') {
      if (depth === 0) return index + closingBraces
      depth -= 1
      index += 1
    } else index += 1
  }
  return source.length
}

export function scanCFamily(source: string, syntax: CFamilySyntax): CommentEdit[] {
  const edits: CommentEdit[] = []
  scanCode({ source, syntax, edits }, 0, 0)
  const lines = edits.filter((edit) => source.startsWith('//', edit.start))
  const kept = new Set(withoutLegalNotices(source, lines))
  return edits.filter((edit) => !source.startsWith('//', edit.start) || kept.has(edit))
}
