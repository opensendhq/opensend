import {
  CSS_COMMENT_CLOSE,
  CSS_COMMENT_OPEN,
  CSS_FUNCTION_NAME_MOST,
  CSS_HTML_MARKS,
  CSS_MISTAKE_KINDS,
  CSS_MISTAKES_MOST,
  CSS_NAME_PARTS,
  CSS_RULE_KINDS,
  HTML_QUOTES,
} from '@/constants/html-email'
import type {
  CssCommentless,
  CssDeclaration,
  CssRule,
  CssSheet,
} from '@/types/interfaces/html-email'
import type { CssMistakeKind } from '@/types/types/html-email'

export const cssWithoutComments = (css: string): CssCommentless => {
  const pieces: string[] = []
  let at = 0
  while (at < css.length) {
    const open = css.indexOf(CSS_COMMENT_OPEN, at)
    if (open < 0) break
    const close = css.indexOf(CSS_COMMENT_CLOSE, open + CSS_COMMENT_OPEN.length)
    const end = close < 0 ? css.length : close + CSS_COMMENT_CLOSE.length
    pieces.push(css.slice(at, open), ' '.repeat(end - open))
    at = end
    if (close < 0) return { css: pieces.join(''), unclosed: open }
  }
  pieces.push(css.slice(at))
  return { css: pieces.join(''), unclosed: null }
}

const stringEnd = (css: string, from: number): number => {
  const quote = css.charAt(from)
  let at = from + 1
  while (at < css.length) {
    const letter = css.charAt(at)
    if (letter === '\\') at += 1
    else if (letter === quote || letter === '\n') return at
    at += 1
  }
  return css.length
}

const declarationOf = (text: string, at: number): CssDeclaration | null => {
  const colon = text.indexOf(':')
  if (colon < 0) return null
  const lead = text.length - text.trimStart().length
  return {
    name: text.slice(0, colon).trim().toLowerCase(),
    value: text.slice(colon + 1).trim(),
    at: at + lead,
    end: at + text.trimEnd().length,
  }
}

const withoutMarks = (text: string): string =>
  CSS_HTML_MARKS.reduce((left, mark) => left.replaceAll(mark, ' '.repeat(mark.length)), text)

export const cssSheet = (written: string): CssSheet => {
  const { css: uncommented, unclosed } = cssWithoutComments(written)
  const css = withoutMarks(uncommented)
  const sheet: CssSheet = { rules: [], mistakes: [] }
  const open: CssRule[] = []
  let openRules = 0
  let start = 0
  let round = 0

  const addMistake = (kind: CssMistakeKind, at: number): void => {
    if (sheet.mistakes.length < CSS_MISTAKES_MOST) sheet.mistakes.push({ kind, at })
  }

  const ruleFrom = (from: number, to: number): CssRule => {
    const text = css.slice(from, to)
    const prelude = text.trim()
    return {
      kind: prelude.startsWith('@') ? CSS_RULE_KINDS.AT : CSS_RULE_KINDS.RULE,
      prelude,
      at: from + text.length - text.trimStart().length,
      nested: openRules > 0,
      conditional: open.length > openRules,
      declarations: [],
    }
  }

  const endPart = (end: number): void => {
    const from = start
    const text = css.slice(from, end)
    const within = open.at(-1)
    start = end + 1
    round = 0
    if (!text.trim()) return
    const part = ruleFrom(from, end)
    if (part.kind === CSS_RULE_KINDS.AT) {
      sheet.rules.push(part)
      return
    }
    const declaration = within ? declarationOf(text, from) : null
    if (declaration && within) within.declarations.push(declaration)
    else addMistake(CSS_MISTAKE_KINDS.NO_COLON, part.at)
  }

  if (unclosed !== null) addMistake(CSS_MISTAKE_KINDS.COMMENT, unclosed)
  for (let at = 0; at < css.length; at += 1) {
    const letter = css.charAt(at)
    if (HTML_QUOTES.includes(letter)) at = stringEnd(css, at)
    else if (letter === '(') round += 1
    else if (letter === ')') round = Math.max(0, round - 1)
    else if (letter === ';' && round === 0) endPart(at)
    else if (letter === '{') {
      const rule = ruleFrom(start, at)
      sheet.rules.push(rule)
      open.push(rule)
      if (rule.kind === CSS_RULE_KINDS.RULE) openRules += 1
      start = at + 1
      round = 0
    } else if (letter === '}') {
      endPart(at)
      const ended = open.pop()
      if (!ended) addMistake(CSS_MISTAKE_KINDS.STRAY, at)
      else if (ended.kind === CSS_RULE_KINDS.RULE) openRules -= 1
    }
  }
  const left = open.at(-1)
  if (left) addMistake(CSS_MISTAKE_KINDS.UNCLOSED, left.at)
  else if (css.slice(start).trim()) endPart(css.length)
  return sheet
}

export const cssInline = (written: string): CssDeclaration[] => {
  const { css } = cssWithoutComments(written)
  const declarations: CssDeclaration[] = []
  let start = 0
  let round = 0
  const add = (end: number): void => {
    const declaration = declarationOf(css.slice(start, end), start)
    if (declaration?.name) declarations.push(declaration)
    start = end + 1
  }
  for (let at = 0; at < css.length; at += 1) {
    const letter = css.charAt(at)
    if (HTML_QUOTES.includes(letter)) at = stringEnd(css, at)
    else if (letter === '(') round += 1
    else if (letter === ')') round = Math.max(0, round - 1)
    else if (letter === ';' && round === 0) add(at)
  }
  if (start < css.length) add(css.length)
  return declarations
}

export const cssFunctions = (value: string): string[] => {
  const names: string[] = []
  let at = value.indexOf('(')
  while (at >= 0) {
    let from = at
    while (
      from > 0 &&
      at - from < CSS_FUNCTION_NAME_MOST &&
      CSS_NAME_PARTS.test(value.charAt(from - 1))
    ) {
      from -= 1
    }
    if (from < at) names.push(value.slice(from, at).toLowerCase())
    at = value.indexOf('(', at + 1)
  }
  return names
}
