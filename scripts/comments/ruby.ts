import { execFileSync } from 'node:child_process'

import { RUBY_SCANNER_ARGUMENTS } from '@/comments/constants'
import { withoutLegalNotices } from '@/comments/hash'
import { RUBY_PATHS } from '@/comments/ruby-paths'
import type { CommentEdit } from '@/comments/types'

const scanned = new Map<string, CommentEdit[] | null>()

let usableRuby: string | null | undefined

function scanWith(
  ruby: string,
  sources: string[],
): Array<Array<[number, number]> | null> | null {
  try {
    const output = execFileSync(ruby, RUBY_SCANNER_ARGUMENTS, {
      input: JSON.stringify(sources),
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024,
    })
    return JSON.parse(output) as Array<Array<[number, number]> | null>
  } catch {
    return null
  }
}

function runScanner(sources: string[]): Array<Array<[number, number]> | null> | null {
  if (usableRuby === null) return null
  for (const ruby of usableRuby ? [usableRuby] : RUBY_PATHS) {
    const results = scanWith(ruby, sources)
    if (results) {
      usableRuby = ruby
      return results
    }
  }
  usableRuby ??= null
  return null
}

export const rubyScannerMissing = (): boolean => usableRuby === null

function editsOf(source: string, ranges: Array<[number, number]> | null | undefined) {
  if (!ranges) return null
  return withoutLegalNotices(
    source,
    ranges.map(([start, end]) => ({ start, end })),
  )
}

export function primeRuby(sources: string[]) {
  const pending = [...new Set(sources)].filter((source) => !scanned.has(source))
  if (pending.length === 0) return
  const results = runScanner(pending)
  if (!results) return
  pending.forEach((source, index) => scanned.set(source, editsOf(source, results[index])))
}

export function scanRuby(source: string): CommentEdit[] | null {
  const cached = scanned.get(source)
  if (cached !== undefined) return cached
  return editsOf(source, runScanner([source])?.[0])
}
