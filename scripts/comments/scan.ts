import {
  CSHARP_SYNTAX,
  EXCLUDED_PATTERNS,
  GO_SYNTAX,
  JAVA_SYNTAX,
  LANGUAGE_PATTERNS,
  LANGUAGES,
  RUST_SYNTAX,
  SQL_KEPT_COMMENT,
} from '@/comments/constants'
import type { CommentEdit, Language } from '@/comments/types'
import { scanDelimited } from '@/comments/delimited'
import { scanScript } from '@/comments/script'
import { scanMarkup } from '@/comments/markup'
import { scanHash } from '@/comments/hash'
import { scanCFamily } from '@/comments/c-family'
import { scanPhp } from '@/comments/php'
import { scanPython } from '@/comments/python'
import { scanRuby } from '@/comments/ruby'

export function languageOf(path: string): Language | null {
  if (EXCLUDED_PATTERNS.some((pattern) => pattern.test(path))) return null
  return LANGUAGE_PATTERNS.find(({ pattern }) => pattern.test(path))?.language ?? null
}

function scanSql(source: string) {
  return scanDelimited(source, {
    lineComment: '--',
    quotes: ["'", '"'],
    backslashEscapes: false,
  }).filter((edit) => !SQL_KEPT_COMMENT.test(source.slice(edit.start, edit.end)))
}

export function scanSource(path: string, source: string): CommentEdit[] | null {
  const language = languageOf(path)
  if (language === null) return []
  if (language === LANGUAGES.SCRIPT) return scanScript(path, source)
  if (language === LANGUAGES.SQL) return scanSql(source)
  if (language === LANGUAGES.CSS) {
    return scanDelimited(source, { lineComment: null, quotes: ["'", '"'], backslashEscapes: true })
  }
  if (language === LANGUAGES.JSON) {
    return scanDelimited(source, { lineComment: '//', quotes: ['"'], backslashEscapes: true })
  }
  if (language === LANGUAGES.MARKUP) return scanMarkup(source)
  if (language === LANGUAGES.GO) return scanCFamily(source, GO_SYNTAX)
  if (language === LANGUAGES.JAVA) return scanCFamily(source, JAVA_SYNTAX)
  if (language === LANGUAGES.CSHARP) return scanCFamily(source, CSHARP_SYNTAX)
  if (language === LANGUAGES.RUST) return scanCFamily(source, RUST_SYNTAX)
  if (language === LANGUAGES.PYTHON) return scanPython(source)
  if (language === LANGUAGES.RUBY) return scanRuby(source)
  if (language === LANGUAGES.PHP) return scanPhp(source)
  return scanHash(source, language)
}
