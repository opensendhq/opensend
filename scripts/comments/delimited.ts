import type { CommentEdit, DelimitedSyntax } from '@/comments/types'
import { editForComment } from '@/comments/directives'

function skipQuoted(source: string, start: number, quote: string, backslashEscapes: boolean) {
  let index = start + 1
  while (index < source.length) {
    if (backslashEscapes && source[index] === '\\') index += 2
    else if (source[index] === quote) return index + 1
    else index += 1
  }
  return source.length
}

export function scanDelimited(source: string, syntax: DelimitedSyntax): CommentEdit[] {
  const edits: CommentEdit[] = []
  let index = 0
  while (index < source.length) {
    const character = source[index]
    if (syntax.quotes.includes(character)) {
      index = skipQuoted(source, index, character, syntax.backslashEscapes)
      continue
    }
    const isLineComment =
      syntax.lineComment !== null && source.startsWith(syntax.lineComment, index)
    const isBlockComment = source.startsWith('/*', index)
    if (!isLineComment && !isBlockComment) {
      index += 1
      continue
    }
    const close = isLineComment ? source.indexOf('\n', index) : source.indexOf('*/', index + 2)
    const end = close === -1 ? source.length : isLineComment ? close : close + 2
    const edit = isLineComment ? { start: index, end } : editForComment(source, index, end)
    if (edit) edits.push(edit)
    index = end
  }
  return edits
}
