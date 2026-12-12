import {
  PYTHON_CLOSERS,
  PYTHON_CODING_LINE,
  PYTHON_CODING_LINES,
  PYTHON_DIRECTIVES,
  PYTHON_FORMAT_MARKS,
  PYTHON_NAMED_ESCAPE,
  PYTHON_OPENERS,
  PYTHON_QUOTES,
  PYTHON_RAW_MARK,
  PYTHON_SHEBANG,
  PYTHON_STRING_PREFIXES,
  PYTHON_TRIPLE,
  PYTHON_WORD,
} from '@/comments/constants'
import { withoutLegalNotices } from '@/comments/hash'
import type { CommentEdit, PythonField, PythonScan } from '@/comments/types'

function lineEndOf(source: string, index: number) {
  const newline = source.indexOf('\n', index)
  return newline === -1 ? source.length : newline
}

function wordEndOf(source: string, index: number) {
  let end = index
  while (end < source.length && PYTHON_WORD.test(source[end])) end += 1
  return end
}

function skipFormatSpec(scan: PythonScan, from: number, triple: boolean): number {
  const { source } = scan
  let index = from
  while (index < source.length) {
    const character = source[index]
    if (character === '{') index = skipField(scan, index + 1, triple)
    else if (character === '}') return index + 1
    else if (character === '\n' && !triple) return index
    else index += 1
  }
  return source.length
}

function skipField(scan: PythonScan, from: number, triple: boolean): number {
  const { source } = scan
  const index = scanCode(scan, from, { triple })
  if (source[index] === ':') return skipFormatSpec(scan, index + 1, triple)
  return source[index] === '}' ? index + 1 : index
}

function skipString(scan: PythonScan, start: number, prefix: string): number {
  const { source } = scan
  const quote = source[start]
  const triple = source.startsWith(quote.repeat(PYTHON_TRIPLE), start)
  const closing = triple ? quote.repeat(PYTHON_TRIPLE) : quote
  const marks = prefix.toLowerCase()
  const raw = marks.includes(PYTHON_RAW_MARK)
  const formatted = PYTHON_FORMAT_MARKS.some((mark) => marks.includes(mark))
  let index = start + closing.length
  while (index < source.length) {
    const character = source[index]
    if (character === '\\') {
      const next = source[index + 1]
      if (formatted && next === '{') index += 1
      else if (!raw && source.startsWith(PYTHON_NAMED_ESCAPE, index + 1)) {
        const close = source.indexOf('}', index)
        index = close === -1 ? source.length : close + 1
      } else index += 2
      continue
    }
    if (!triple && character === '\n') return index + 1
    if (source.startsWith(closing, index)) return index + closing.length
    if (formatted && character === '{') {
      index = source[index + 1] === '{' ? index + 2 : skipField(scan, index + 1, triple)
      continue
    }
    index += 1
  }
  return source.length
}

function scanCode(scan: PythonScan, from: number, field: PythonField | null): number {
  const { source, edits } = scan
  let index = from
  let depth = 0
  while (index < source.length) {
    const character = source[index]
    if (character === '#') {
      const end = lineEndOf(source, index)
      edits.push({ start: index, end: index + source.slice(index, end).trimEnd().length })
      index = end
      continue
    }
    if (PYTHON_WORD.test(character)) {
      const end = wordEndOf(source, index)
      const word = source.slice(index, end)
      const prefixed =
        PYTHON_QUOTES.includes(source[end]) &&
        PYTHON_STRING_PREFIXES.includes(word.toLowerCase())
      index = prefixed ? skipString(scan, end, word) : end
      continue
    }
    if (PYTHON_QUOTES.includes(character)) {
      index = skipString(scan, index, '')
      continue
    }
    if (field !== null) {
      if (depth === 0 && (character === '}' || character === ':')) return index
      if (character === '\n' && !field.triple) return index
      if (PYTHON_OPENERS.includes(character)) depth += 1
      if (PYTHON_CLOSERS.includes(character)) depth -= 1
    }
    index += 1
  }
  return source.length
}

function startOf(source: string) {
  return source.startsWith(PYTHON_SHEBANG) ? lineEndOf(source, 0) : 0
}

function isCodingLine(source: string, edit: CommentEdit) {
  const lines = source.slice(0, edit.start).split('\n')
  if (lines.length > PYTHON_CODING_LINES) return false
  const line = source.slice(edit.start - lines.at(-1)!.length, edit.end)
  return PYTHON_CODING_LINE.test(line)
}

function directiveOf(body: string) {
  for (const { pattern } of PYTHON_DIRECTIVES) {
    const match = body.match(pattern)
    if (match) return match[0].trimEnd()
  }
  return null
}

export function scanPython(source: string): CommentEdit[] {
  const found: CommentEdit[] = []
  scanCode({ source, edits: found }, startOf(source), null)
  const prose: CommentEdit[] = []
  const kept: CommentEdit[] = []
  for (const edit of found) {
    if (isCodingLine(source, edit)) continue
    const body = source.slice(edit.start + 1, edit.end).trim()
    const directive = directiveOf(body)
    if (directive === null) prose.push(edit)
    else if (directive !== body) kept.push({ ...edit, replacement: `# ${directive}` })
  }
  return [...withoutLegalNotices(source, prose), ...kept].sort((a, b) => a.start - b.start)
}
