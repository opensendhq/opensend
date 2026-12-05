import {
  HASH_COMMENT_LINE,
  HEREDOC_START,
  LANGUAGES,
  LEADING_TABS,
  LEGAL_NOTICE,
  SHELL_WORD_BOUNDARY,
  TOML_MULTILINE_OPENER,
  YAML_BLOCK_SCALAR,
} from '@/comments/constants'
import type { CommentEdit, Language, QuoteState, ScannedLine } from '@/comments/types'

function linesOf(source: string): ScannedLine[] {
  let offset = 0
  return source.split('\n').map((text) => {
    const line = { text, offset }
    offset += text.length + 1
    return line
  })
}

function indentOf(text: string) {
  return text.length - text.trimStart().length
}

function findCommentStart(text: string, language: Language, state: QuoteState) {
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (state.quote) {
      if (character === '\\' && state.quote === '"') index += 1
      else if (character === state.quote) state.quote = null
      continue
    }
    if (character === '\\' && language === LANGUAGES.SHELL) {
      index += 1
      continue
    }
    if (character === '"' || character === "'") {
      state.quote = character
      continue
    }
    if (character !== '#') continue
    if (language === LANGUAGES.TOML) return index
    if (index === 0 || SHELL_WORD_BOUNDARY.test(text[index - 1])) return index
  }
  return -1
}

export function withoutLegalNotices(source: string, edits: CommentEdit[]) {
  const blocks: CommentEdit[][] = []
  for (const edit of edits) {
    const previous = blocks.at(-1)?.at(-1)
    const isContinuation = previous && source.slice(previous.end, edit.start).trim() === ''
    if (isContinuation) blocks.at(-1)?.push(edit)
    else blocks.push([edit])
  }
  return blocks
    .filter((block) => !LEGAL_NOTICE.test(source.slice(block[0].start, block.at(-1)?.end)))
    .flat()
}

function scanFullLines(source: string): CommentEdit[] {
  const edits: CommentEdit[] = []
  for (const { text, offset } of linesOf(source)) {
    if (HASH_COMMENT_LINE.test(text) && !text.startsWith('#!')) {
      edits.push({ start: offset, end: offset + text.length })
    }
  }
  return edits
}

function scanTokenized(source: string, language: Language): CommentEdit[] {
  const edits: CommentEdit[] = []
  const state = { quote: null as string | null }
  let heredocTag: string | null = null
  let stripsTabs = false
  let blockScalarIndent: number | null = null
  let multilineDelimiter: string | null = null
  for (const [lineNumber, { text, offset }] of linesOf(source).entries()) {
    if (heredocTag !== null) {
      if ((stripsTabs ? text.replace(LEADING_TABS, '') : text) === heredocTag) heredocTag = null
      continue
    }
    if (blockScalarIndent !== null) {
      if (text.trim() === '' || indentOf(text) > blockScalarIndent) continue
      blockScalarIndent = null
    }
    if (multilineDelimiter !== null) {
      if (text.includes(multilineDelimiter)) multilineDelimiter = null
      continue
    }
    if (lineNumber === 0 && text.startsWith('#!')) continue
    const tomlOpener = language === LANGUAGES.TOML ? text.match(TOML_MULTILINE_OPENER) : null
    if (tomlOpener && text.split(tomlOpener[1]).length === 2) {
      multilineDelimiter = tomlOpener[1]
      continue
    }
    const wasQuoted = state.quote !== null
    const commentStart = findCommentStart(text, language, state)
    const code = commentStart === -1 ? text : text.slice(0, commentStart)
    if (commentStart !== -1 && !wasQuoted) {
      edits.push({ start: offset + commentStart, end: offset + text.length })
    }
    if (language === LANGUAGES.SHELL && state.quote === null) {
      const heredoc = code.match(HEREDOC_START)
      if (heredoc) {
        heredocTag = heredoc[3]
        stripsTabs = heredoc[1] === '-'
      }
    }
    if (language === LANGUAGES.YAML && YAML_BLOCK_SCALAR.test(code.trimEnd())) {
      blockScalarIndent = indentOf(text)
    }
    if (language === LANGUAGES.YAML) state.quote = null
  }
  return edits
}

export function scanHash(source: string, language: Language): CommentEdit[] {
  const edits = language === LANGUAGES.LINE ? scanFullLines(source) : scanTokenized(source, language)
  return withoutLegalNotices(source, edits)
}
