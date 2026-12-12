import {
  RUBY_ANY_SPACE,
  RUBY_CONSTANT_START,
  RUBY_DATA,
  RUBY_DEFINITION,
  RUBY_DIGIT,
  RUBY_DIRECTIVES,
  RUBY_DOC_END,
  RUBY_DOT,
  RUBY_DOC_START,
  RUBY_END_KEYWORDS,
  RUBY_GLOBAL_SPECIALS,
  RUBY_HEREDOC_RAW,
  RUBY_HEREDOC_START,
  RUBY_HEX_DIGIT,
  RUBY_LEADING_COMMENTS,
  RUBY_OCTAL_DIGIT,
  RUBY_OPERATOR_NAMES,
  RUBY_PAIRS,
  RUBY_PERCENT_DELIMITER,
  RUBY_PERCENT_RAW,
  RUBY_PERCENT_REGEX,
  RUBY_PERCENT_TYPES,
  RUBY_RANGE_DOTS,
  RUBY_REGEX_FLAG,
  RUBY_SELF_PREFIX,
  RUBY_SETTER_STOPS,
  RUBY_SHEBANG,
  RUBY_SPACE,
  RUBY_VALUE_KEYWORDS,
  RUBY_WORD,
  RUBY_WORD_START,
} from '@/comments/constants'
import { withoutLegalNotices } from '@/comments/hash'
import type {
  CommentEdit,
  RubyHeredoc,
  RubyHeredocStart,
  RubyPercent,
  RubyScan,
} from '@/comments/types'

function lineEndOf(source: string, index: number) {
  const newline = source.indexOf('\n', index)
  return newline === -1 ? source.length : newline
}

function nextLineOf(source: string, index: number) {
  return Math.min(lineEndOf(source, index) + 1, source.length)
}

function wordEndOf(source: string, index: number) {
  let end = index
  while (end < source.length && RUBY_WORD.test(source[end])) end += 1
  return end
}

function runEndOf(source: string, index: number, pattern: RegExp, most: number) {
  let end = index
  while (end < source.length && end - index < most && pattern.test(source[end])) end += 1
  return end
}

function startsWord(source: string, index: number, word: string) {
  if (!source.startsWith(word, index)) return false
  const after = source[index + word.length]
  return after === undefined || RUBY_ANY_SPACE.test(after)
}

function isData(source: string, index: number) {
  if (!source.startsWith(RUBY_DATA, index)) return false
  const rest = source.slice(index + RUBY_DATA.length, lineEndOf(source, index))
  return rest === '' || rest === '\r'
}

function operatorAt(source: string, index: number) {
  return RUBY_OPERATOR_NAMES.find((name) => source.startsWith(name, index)) ?? null
}

function flagsEndOf(source: string, index: number) {
  let end = index
  while (end < source.length && RUBY_REGEX_FLAG.test(source[end])) end += 1
  return end
}

function numberEndOf(source: string, index: number) {
  let end = wordEndOf(source, index)
  while (source[end] === '.' && RUBY_DIGIT.test(source[end + 1] ?? '')) {
    end = wordEndOf(source, end + 1)
  }
  return end
}

function globalEndOf(source: string, index: number) {
  const next = source[index + 1] ?? ''
  if (next === '-') return Math.min(index + 3, source.length)
  if (RUBY_DIGIT.test(next)) return runEndOf(source, index + 1, RUBY_DIGIT, source.length)
  if (next !== '' && RUBY_GLOBAL_SPECIALS.includes(next)) return index + 2
  return wordEndOf(source, index + 1)
}

function controlEndOf(source: string, index: number): number {
  return source[index] === '\\' ? escapeEndOf(source, index + 1) : index + 1
}

function escapeEndOf(source: string, index: number): number {
  const kind = source[index] ?? ''
  if (kind === 'u' && source[index + 1] === '{') {
    const close = source.indexOf('}', index)
    return close === -1 ? source.length : close + 1
  }
  if (kind === 'u') return runEndOf(source, index + 1, RUBY_HEX_DIGIT, 4)
  if (kind === 'x') return runEndOf(source, index + 1, RUBY_HEX_DIGIT, 2)
  if (RUBY_OCTAL_DIGIT.test(kind)) return runEndOf(source, index, RUBY_OCTAL_DIGIT, 3)
  if ((kind === 'C' || kind === 'M') && source[index + 1] === '-') {
    return controlEndOf(source, index + 2)
  }
  if (kind === 'c') return controlEndOf(source, index + 1)
  return index + 1
}

function characterEndOf(source: string, index: number) {
  const point = source.codePointAt(index + 1)
  if (point === undefined) return null
  const first = String.fromCodePoint(point)
  if (RUBY_ANY_SPACE.test(first)) return null
  const end = first === '\\' ? escapeEndOf(source, index + 2) : index + 1 + first.length
  const after = source[end]
  return after !== undefined && RUBY_WORD.test(after) ? null : end
}

function percentOf(source: string, index: number, value: boolean): RubyPercent | null {
  const kind = source[index + 1] ?? ''
  if (kind !== '' && RUBY_PERCENT_TYPES.includes(kind)) {
    const open = source[index + 2] ?? ''
    if (open === '' || !RUBY_PERCENT_DELIMITER.test(open)) return null
    return {
      body: index + 3,
      open,
      interpolating: !RUBY_PERCENT_RAW.includes(kind),
      regex: kind === RUBY_PERCENT_REGEX,
    }
  }
  if (kind === '' || !RUBY_PERCENT_DELIMITER.test(kind) || (!value && kind === '=')) return null
  return { body: index + 2, open: kind, interpolating: true, regex: false }
}

function heredocOf(source: string, index: number): RubyHeredocStart | null {
  const found = source.slice(index, lineEndOf(source, index)).match(RUBY_HEREDOC_START)
  if (!found) return null
  const [whole, flag, quote, quoted, bare] = found
  return {
    heredoc: {
      terminator: quoted ?? bare ?? '',
      indented: flag !== '',
      raw: quote === RUBY_HEREDOC_RAW,
    },
    end: index + whole.length,
  }
}

function definitionEndOf(source: string, index: number) {
  let at = index
  while (at < source.length && RUBY_SPACE.test(source[at])) at += 1
  if (source.startsWith(RUBY_SELF_PREFIX, at)) at += RUBY_SELF_PREFIX.length
  if (RUBY_WORD_START.test(source[at] ?? '')) {
    const end = wordEndOf(source, at)
    const suffix = source[end]
    if (suffix === '?' || suffix === '!') return end + 1
    return suffix === '=' && source[end + 1] === '(' ? end + 1 : end
  }
  return at + (operatorAt(source, at)?.length ?? 0)
}

function docEndOf(source: string, index: number) {
  let line = nextLineOf(source, index)
  while (line < source.length) {
    if (startsWord(source, line, RUBY_DOC_END)) return lineEndOf(source, line)
    line = nextLineOf(source, line)
  }
  return source.length
}

function skipDelimited(scan: RubyScan, from: number, open: string, interpolating: boolean) {
  const { source } = scan
  const close = RUBY_PAIRS[open] ?? open
  let depth = 0
  let index = from
  while (index < source.length) {
    const character = source[index]
    if (character === '\\') index += 2
    else if (interpolating && character === '#' && source[index + 1] === '{') {
      index = scanCode(scan, index + 2, true) + 1
    } else if (character === close && depth === 0) return index + 1
    else {
      if (character === close) depth -= 1
      else if (character === open && close !== open) depth += 1
      index += 1
    }
  }
  return source.length
}

function symbolEndOf(scan: RubyScan, index: number) {
  const { source } = scan
  const next = source[index + 1] ?? ''
  if (next === '"' || next === "'") return skipDelimited(scan, index + 2, next, next === '"')
  if (next === '$') return globalEndOf(source, index + 1)
  if (next === '@') return wordEndOf(source, index + (source[index + 2] === '@' ? 3 : 2))
  if (next !== '' && RUBY_WORD_START.test(next)) {
    const end = wordEndOf(source, index + 1)
    const suffix = source[end]
    if (suffix === '?' || suffix === '!') return end + 1
    return suffix === '=' && !RUBY_SETTER_STOPS.includes(source[end + 1] ?? '') ? end + 1 : end
  }
  const operator = operatorAt(source, index + 1)
  return operator ? index + 1 + operator.length : null
}

function isTerminator(line: string, heredoc: RubyHeredoc) {
  const text = line.endsWith('\r') ? line.slice(0, -1) : line
  return (heredoc.indented ? text.trimStart() : text) === heredoc.terminator
}

function skipHeredoc(scan: RubyScan, from: number, heredoc: RubyHeredoc) {
  const { source } = scan
  let index = from
  let lineStart = true
  while (index < source.length) {
    if (lineStart) {
      const end = lineEndOf(source, index)
      if (isTerminator(source.slice(index, end), heredoc)) return nextLineOf(source, index)
      if (heredoc.raw) {
        index = end + 1
        continue
      }
      lineStart = false
    }
    const character = source[index]
    if (character === '\\') {
      lineStart = source[index + 1] === '\n'
      index += 2
    } else if (character === '#' && source[index + 1] === '{') {
      index = scanCode(scan, index + 2, true) + 1
    } else {
      lineStart = character === '\n'
      index += 1
    }
  }
  return source.length
}

function skipHeredocs(scan: RubyScan, from: number) {
  return scan.heredocs
    .splice(0)
    .reduce((index, heredoc) => skipHeredoc(scan, index, heredoc), from)
}

function scanCode(scan: RubyScan, from: number, inside: boolean): number {
  const { source, edits } = scan
  let index = from
  let value = true
  let spaced = false
  let command = false
  let dotted = false
  let depth = 0
  while (index < source.length) {
    if (!inside && (index === 0 || source[index - 1] === '\n')) {
      if (isData(source, index)) return source.length
      if (startsWord(source, index, RUBY_DOC_START)) {
        const end = docEndOf(source, index)
        edits.push({ start: index, end })
        index = end
        continue
      }
    }
    const character = source[index]
    if (character === '\n') {
      index = scan.heredocs.length > 0 ? skipHeredocs(scan, index + 1) : index + 1
      value = true
      spaced = false
      command = false
      dotted = false
      continue
    }
    if (RUBY_SPACE.test(character) || character === '\\') {
      spaced = true
      index += 1
      continue
    }
    if (character === '#') {
      const end = lineEndOf(source, index)
      edits.push({ start: index, end: index + source.slice(index, end).trimEnd().length })
      index = end
      continue
    }
    const atStart = value
    const argument = spaced && command
    const expression = atStart || argument
    const afterDot = dotted
    spaced = false
    dotted = false
    command = false
    value = false
    if (afterDot && !RUBY_WORD_START.test(character)) {
      const operator = operatorAt(source, index)
      if (operator) {
        index += operator.length
        command = true
        continue
      }
    }
    if (RUBY_WORD_START.test(character)) {
      const end = wordEndOf(source, index)
      const word = source.slice(index, end)
      const suffix = source[end]
      const named = (suffix === '?' || suffix === '!') && source[end + 1] !== '=' ? end + 1 : end
      if (!afterDot && source[named] === ':' && source[named + 1] !== ':') {
        index = named + 1
        value = true
        continue
      }
      index = named
      if (afterDot) command = true
      else if (word === RUBY_DEFINITION) index = definitionEndOf(source, index)
      else if (RUBY_VALUE_KEYWORDS.includes(word)) value = true
      else if (!RUBY_END_KEYWORDS.includes(word)) command = !RUBY_CONSTANT_START.test(character)
      continue
    }
    if (character === '"' || character === '`') {
      index = skipDelimited(scan, index + 1, character, true)
      continue
    }
    if (character === "'") {
      index = skipDelimited(scan, index + 1, character, false)
      continue
    }
    if (character === ':') {
      if (source[index + 1] === ':') {
        index += 2
        dotted = true
        continue
      }
      const end = symbolEndOf(scan, index)
      if (end === null) {
        index += 1
        value = true
      } else index = end
      continue
    }
    if (character === '?') {
      const end = expression ? characterEndOf(source, index) : null
      if (end === null) {
        index += 1
        value = true
      } else index = end
      continue
    }
    if (character === '%') {
      const literal = expression ? percentOf(source, index, atStart) : null
      if (literal === null) {
        index += 1
        value = true
        continue
      }
      index = skipDelimited(scan, literal.body, literal.open, literal.interpolating)
      if (literal.regex) index = flagsEndOf(source, index)
      continue
    }
    if (character === '/') {
      const next = source[index + 1] ?? ''
      const regex =
        atStart || (argument && next !== '' && !RUBY_ANY_SPACE.test(next) && next !== '=')
      if (!regex) {
        index += 1
        value = true
        continue
      }
      index = flagsEndOf(source, skipDelimited(scan, index + 1, character, true))
      continue
    }
    if (character === '<' && source[index + 1] === '<') {
      const start = expression ? heredocOf(source, index) : null
      if (start === null) {
        index += 2
        value = true
        continue
      }
      scan.heredocs.push(start.heredoc)
      index = start.end
      continue
    }
    if (character === '$') {
      index = globalEndOf(source, index)
      continue
    }
    if (character === '@') {
      index = wordEndOf(source, index + (source[index + 1] === '@' ? 2 : 1))
      continue
    }
    if (RUBY_DIGIT.test(character)) {
      index = numberEndOf(source, index)
      continue
    }
    if (character === '{') {
      depth += 1
      index += 1
      value = true
      continue
    }
    if (character === '}') {
      if (inside && depth === 0) return index
      depth -= 1
      index += 1
      continue
    }
    if (character === ')' || character === ']') {
      index += 1
      continue
    }
    if (character === '.' && source[index + 1] !== '.') {
      index += 1
      dotted = true
      continue
    }
    if (character === '&' && source[index + 1] === '.') {
      index += 2
      dotted = true
      continue
    }
    index = character === '.' ? runEndOf(source, index, RUBY_DOT, RUBY_RANGE_DOTS) : index + 1
    value = true
  }
  return source.length
}

function startOf(source: string) {
  return source.startsWith(RUBY_SHEBANG) ? lineEndOf(source, 0) : 0
}

function leadingEndOf(source: string, edits: CommentEdit[]) {
  let end = startOf(source)
  for (const edit of edits) {
    if (source.slice(end, edit.start).trim() !== '') break
    end = edit.end
  }
  return end
}

function keptOf(body: string, leading: boolean) {
  if (leading && RUBY_LEADING_COMMENTS.some((pattern) => pattern.test(body))) return body
  const directive = RUBY_DIRECTIVES.find(({ pattern }) => pattern.test(body))
  return directive ? directive.keep(body).trim() : null
}

export function scanRuby(source: string): CommentEdit[] {
  const found: CommentEdit[] = []
  scanCode({ source, edits: found, heredocs: [] }, startOf(source), false)
  const edits = found.sort((a, b) => a.start - b.start)
  const leadingEnd = leadingEndOf(source, edits)
  const prose: CommentEdit[] = []
  const kept: CommentEdit[] = []
  for (const edit of edits) {
    const text = source.slice(edit.start, edit.end)
    const body = text.startsWith('#') ? text.slice(1).trim() : null
    const keep = body === null ? null : keptOf(body, edit.end <= leadingEnd)
    if (keep === null) prose.push(edit)
    else if (keep !== body) kept.push({ ...edit, replacement: `# ${keep}` })
  }
  return [...withoutLegalNotices(source, prose), ...kept].sort((a, b) => a.start - b.start)
}
