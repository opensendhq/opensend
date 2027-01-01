import {
  HTML_ATTRIBUTE_STOPS,
  HTML_BLANKS,
  HTML_COMMENT_CLOSE,
  HTML_COMMENT_OPEN,
  HTML_DOCTYPE_WORD,
  HTML_LETTER,
  HTML_NAME_STOPS,
  HTML_QUOTES,
  HTML_RAW_NAMES,
  HTML_TOKEN_KINDS,
  HTML_VALUE_STOPS,
} from '@/constants/html-email'
import type { HtmlAttributeRead, HtmlTag, HtmlToken } from '@/types/interfaces/html-email'
import type { HtmlTokenKind } from '@/types/types/html-email'
import {
  DASHBOARD_TEXT_BLANKS,
  DASHBOARD_TEXT_UNSEEN,
} from '@repo/api/constants/dashboard-mail-text'
import { htmlText, htmlValue } from '@/lib/html-entities'

const until = (html: string, from: number, stops: string): number => {
  let at = from
  while (at < html.length && !stops.includes(html.charAt(at))) at += 1
  return at
}

const past = (html: string, from: number, passed: string): number => {
  let at = from
  while (at < html.length && passed.includes(html.charAt(at))) at += 1
  return at
}

const attributeAt = (html: string, from: number): HtmlAttributeRead => {
  const at = past(html, from, `${HTML_BLANKS}/`)
  if (at >= html.length) return { attribute: null, end: html.length, closed: false }
  if (html.charAt(at) === '>') return { attribute: null, end: at + 1, closed: true }
  const nameEnd = until(html, at + 1, HTML_ATTRIBUTE_STOPS)
  const name = html.slice(at, nameEnd).toLowerCase()
  const sign = past(html, nameEnd, HTML_BLANKS)
  if (html.charAt(sign) !== '=') {
    return { attribute: { name, value: '', at }, end: nameEnd, closed: true }
  }
  const valueAt = past(html, sign + 1, HTML_BLANKS)
  const quote = html.charAt(valueAt)
  if (quote && HTML_QUOTES.includes(quote)) {
    const close = html.indexOf(quote, valueAt + 1)
    const end = close < 0 ? html.length : close
    return {
      attribute: { name, value: htmlValue(html.slice(valueAt + 1, end)), at },
      end: close < 0 ? html.length : close + 1,
      closed: close >= 0,
    }
  }
  const end = until(html, valueAt, HTML_VALUE_STOPS)
  return {
    attribute: { name, value: htmlValue(html.slice(valueAt, end)), at },
    end,
    closed: true,
  }
}

const tagAt = (html: string, nameAt: number): HtmlTag => {
  const nameEnd = until(html, nameAt, HTML_NAME_STOPS)
  const tag: HtmlTag = {
    name: html.slice(nameAt, nameEnd).toLowerCase(),
    attributes: [],
    end: nameEnd,
    closed: false,
  }
  while (tag.end < html.length) {
    const read = attributeAt(html, tag.end)
    tag.end = read.end
    if (!read.attribute) {
      tag.closed = read.closed
      return tag
    }
    tag.attributes.push(read.attribute)
  }
  return tag
}

const plainToken = (
  kind: HtmlTokenKind,
  start: number,
  end: number,
  closed: boolean,
  name = '',
): HtmlToken => ({ kind, name, attributes: [], start, end, closed })

const commentAt = (html: string, start: number): HtmlToken => {
  const inside = start + HTML_COMMENT_OPEN.length
  const close = html.indexOf(HTML_COMMENT_CLOSE, inside - 2)
  return close < 0
    ? plainToken(HTML_TOKEN_KINDS.COMMENT, start, html.length, false)
    : plainToken(HTML_TOKEN_KINDS.COMMENT, start, close + HTML_COMMENT_CLOSE.length, true)
}

const declarationAt = (html: string, start: number): HtmlToken => {
  const close = html.indexOf('>', start)
  const word = html.slice(start + 2, start + 2 + HTML_DOCTYPE_WORD.length).toLowerCase()
  return plainToken(
    word === HTML_DOCTYPE_WORD ? HTML_TOKEN_KINDS.DOCTYPE : HTML_TOKEN_KINDS.COMMENT,
    start,
    close < 0 ? html.length : close + 1,
    close >= 0,
  )
}

const markupAt = (html: string, start: number): HtmlToken | null => {
  if (html.startsWith(HTML_COMMENT_OPEN, start)) return commentAt(html, start)
  const next = html.charAt(start + 1)
  if (next === '!' || next === '?') return declarationAt(html, start)
  if (HTML_LETTER.test(next)) {
    return { kind: HTML_TOKEN_KINDS.OPEN, start, ...tagAt(html, start + 1) }
  }
  if (next === '/' && HTML_LETTER.test(html.charAt(start + 2))) {
    return { kind: HTML_TOKEN_KINDS.CLOSE, start, ...tagAt(html, start + 2) }
  }
  return null
}

const rawEnd = (html: string, name: string, from: number): number => {
  let at = html.indexOf('</', from)
  while (at >= 0) {
    const nameEnd = at + 2 + name.length
    const after = html.charAt(nameEnd)
    if (
      html.slice(at + 2, nameEnd).toLowerCase() === name &&
      (!after || HTML_NAME_STOPS.includes(after))
    ) {
      return at
    }
    at = html.indexOf('</', at + 2)
  }
  return html.length
}

export const htmlTokens = (html: string): HtmlToken[] => {
  const tokens: HtmlToken[] = []
  const addText = (start: number, end: number, name: string): void => {
    const last = tokens.at(-1)
    if (last?.kind === HTML_TOKEN_KINDS.TEXT && !last.name && !name) last.end = end
    else tokens.push(plainToken(HTML_TOKEN_KINDS.TEXT, start, end, true, name))
  }
  let at = 0
  while (at < html.length) {
    const open = html.indexOf('<', at)
    const stop = open < 0 ? html.length : open
    if (stop > at) addText(at, stop, '')
    if (open < 0) break
    const token = markupAt(html, open)
    if (!token) {
      addText(open, open + 1, '')
      at = open + 1
      continue
    }
    tokens.push(token)
    at = token.end
    if (token.kind !== HTML_TOKEN_KINDS.OPEN || !HTML_RAW_NAMES.includes(token.name)) continue
    const end = rawEnd(html, token.name, at)
    if (end > at) addText(at, end, token.name)
    at = end
  }
  return tokens
}

export const htmlAttribute = (token: HtmlToken, name: string): string | null =>
  token.attributes.find((attribute) => attribute.name === name)?.value ?? null

export const htmlTextOf = (html: string, token: HtmlToken): string =>
  htmlText(html.slice(token.start, token.end))

export const htmlWords = (text: string): string =>
  text.replace(DASHBOARD_TEXT_UNSEEN, '').replace(DASHBOARD_TEXT_BLANKS, ' ')

export const htmlLineStarts = (html: string): number[] => {
  const starts: number[] = [0]
  let at = html.indexOf('\n')
  while (at >= 0) {
    starts.push(at + 1)
    at = html.indexOf('\n', at + 1)
  }
  return starts
}

export const htmlLineAt = (starts: number[], at: number): number => {
  let low = 0
  let high = starts.length - 1
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if ((starts[middle] ?? 0) <= at) low = middle
    else high = middle - 1
  }
  return low + 1
}
