import {
  JSDOC_TYPE_TAG,
  LEGAL_NOTICE,
  SCRIPT_DIRECTIVES,
  TRIPLE_SLASH_DIRECTIVE,
} from '@/comments/constants'
import type { CommentEdit } from '@/comments/types'

function bodyOf(comment: string) {
  if (comment.startsWith('//')) return comment.slice(2).trim()
  return comment
    .slice(2, -2)
    .replace(/^\s*\*+ ?/gm, '')
    .trim()
}

function keptForm(comment: string, allowsJsDocTypes: boolean) {
  if (TRIPLE_SLASH_DIRECTIVE.test(comment)) return comment
  if (comment.startsWith('/*!') || LEGAL_NOTICE.test(comment)) return comment
  const body = bodyOf(comment)
  if (allowsJsDocTypes && comment.startsWith('/**') && JSDOC_TYPE_TAG.test(body)) return comment
  const directive = SCRIPT_DIRECTIVES.find(({ pattern }) => pattern.test(body))
  if (!directive) return null
  const kept = directive.keep(body).trim()
  if (kept === body) return comment
  return comment.startsWith('//') ? `// ${kept}` : `/* ${kept} */`
}

export function editForComment(
  source: string,
  start: number,
  end: number,
  allowsJsDocTypes = false,
): CommentEdit | null {
  const comment = source.slice(start, end)
  const kept = keptForm(comment, allowsJsDocTypes)
  if (kept === null) return { start, end }
  if (kept === comment) return null
  return { start, end, replacement: kept }
}
