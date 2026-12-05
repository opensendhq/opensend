import { CLOSES_BLOCK, OPENS_BLOCK, WORD_CHARACTER } from '@/comments/constants'
import type { CommentEdit } from '@/comments/types'

function lineStartOf(source: string, index: number) {
  return source.lastIndexOf('\n', index - 1) + 1
}

function lineEndOf(source: string, index: number) {
  const newline = source.indexOf('\n', index)
  return newline === -1 ? source.length : newline
}

function isBlank(value: string) {
  return value.trim() === ''
}

function tidyBlankLines(source: string, at: number) {
  const nextEnd = lineEndOf(source, at)
  const next = at < source.length ? source.slice(at, nextEnd) : null
  const previousStart = at > 0 ? lineStartOf(source, at - 1) : 0
  const previous = at > 0 ? source.slice(previousStart, at - 1) : null
  const nextIsRedundant =
    next !== null &&
    isBlank(next) &&
    (previous === null || isBlank(previous) || OPENS_BLOCK.test(previous))
  if (nextIsRedundant)
    return source.slice(0, at) + source.slice(Math.min(nextEnd + 1, source.length))
  const previousIsRedundant =
    previous !== null && isBlank(previous) && (next === null || CLOSES_BLOCK.test(next))
  if (previousIsRedundant) return source.slice(0, previousStart) + source.slice(at)
  return source
}

function removeSpan(source: string, start: number, end: number) {
  const lineStart = lineStartOf(source, start)
  const lineEnd = lineEndOf(source, end)
  const before = source.slice(lineStart, start)
  const after = source.slice(end, lineEnd)
  if (isBlank(before) && isBlank(after)) {
    const joined = source.slice(0, lineStart) + source.slice(Math.min(lineEnd + 1, source.length))
    return tidyBlankLines(joined, lineStart)
  }
  const left = before.length - before.trimEnd().length
  const right = after.length - after.trimStart().length
  if (isBlank(after)) return source.slice(0, start - left) + source.slice(lineEnd)
  if (isBlank(before)) return source.slice(0, start) + source.slice(end + right)
  const outerStart = start - left
  const outerEnd = end + right
  const keepsSpace =
    (left > 0 && right > 0) ||
    (WORD_CHARACTER.test(source[outerStart - 1]) && WORD_CHARACTER.test(source[outerEnd]))
  return source.slice(0, outerStart) + (keepsSpace ? ' ' : '') + source.slice(outerEnd)
}

export function applyEdits(source: string, edits: CommentEdit[]) {
  return [...edits]
    .sort((a, b) => b.start - a.start)
    .reduce(
      (current, edit) =>
        edit.replacement === undefined
          ? removeSpan(current, edit.start, edit.end)
          : current.slice(0, edit.start) + edit.replacement + current.slice(edit.end),
      source,
    )
}

export function lineNumberAt(source: string, index: number) {
  return source.slice(0, index).split('\n').length
}
