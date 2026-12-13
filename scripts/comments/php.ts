import { execFileSync } from 'node:child_process'

import {
  PHP_SCANNER_ARGUMENTS,
  PHP_SCANNER_BUFFER,
  PHP_SCANNER_COMMAND,
} from '@/comments/constants'
import { withoutLegalNotices } from '@/comments/hash'
import type { CommentEdit, PhpCommentRange } from '@/comments/types'

const scanned = new Map<string, CommentEdit[] | null>()

function runScanner(sources: string[]): Array<PhpCommentRange[] | null> | null {
  try {
    const output = execFileSync(PHP_SCANNER_COMMAND, PHP_SCANNER_ARGUMENTS, {
      input: JSON.stringify(sources),
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
      maxBuffer: PHP_SCANNER_BUFFER,
    })
    return JSON.parse(output) as Array<PhpCommentRange[] | null>
  } catch {
    return null
  }
}

function editsOf(source: string, ranges: PhpCommentRange[] | null | undefined) {
  if (!ranges) return null
  return withoutLegalNotices(
    source,
    ranges.map(([start, end]) => ({ start, end })),
  )
}

export function primePhp(sources: string[]) {
  const pending = [...new Set(sources)].filter((source) => !scanned.has(source))
  if (pending.length === 0) return
  const results = runScanner(pending)
  if (!results) return
  pending.forEach((source, index) => scanned.set(source, editsOf(source, results[index])))
}

export function scanPhp(source: string): CommentEdit[] | null {
  const cached = scanned.get(source)
  if (cached !== undefined) return cached
  return editsOf(source, runScanner([source])?.[0])
}
