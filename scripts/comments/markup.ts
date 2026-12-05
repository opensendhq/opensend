import { LEGAL_NOTICE, MARKUP_CONDITIONAL } from '@/comments/constants'
import type { CommentEdit } from '@/comments/types'

export function scanMarkup(source: string): CommentEdit[] {
  return [...source.matchAll(/<!--[\s\S]*?-->/g)]
    .filter(([comment]) => !MARKUP_CONDITIONAL.test(comment) && !LEGAL_NOTICE.test(comment))
    .map((match) => ({ start: match.index, end: match.index + match[0].length }))
}
