import {
  DASHBOARD_HTML_ASSIGN,
  DASHBOARD_HTML_CLOSING_MARK,
  DASHBOARD_HTML_QUOTES,
  DASHBOARD_HTML_SPACES,
  DASHBOARD_HTML_TAG_NAME,
  DASHBOARD_HTML_TAG_SCAN_MAX,
} from '#api/constants/dashboard-tracking'
import {
  DASHBOARD_HTML_CLOSE,
  DASHBOARD_HTML_COMMENT,
  DASHBOARD_HTML_COMMENT_END,
  DASHBOARD_HTML_OPEN,
} from '#api/constants/dashboard-mail-text'
import type {
  DashboardHtmlAttribute,
  DashboardHtmlTag,
} from '#api/types/interfaces/dashboard-tracking'

const isSpace = (text: string, at: number): boolean =>
  at < text.length && DASHBOARD_HTML_SPACES.includes(text.charAt(at))

export const nextTag = (html: string, from: number): DashboardHtmlTag | null => {
  const start = html.indexOf(DASHBOARD_HTML_OPEN, from)
  if (start < 0) return null
  if (html.startsWith(DASHBOARD_HTML_COMMENT, start)) {
    const close = html.indexOf(DASHBOARD_HTML_COMMENT_END, start + DASHBOARD_HTML_COMMENT.length)
    const end = close < 0 ? html.length : close + DASHBOARD_HTML_COMMENT_END.length
    return { start, end, name: '', closing: false, body: '' }
  }
  const close = html.indexOf(DASHBOARD_HTML_CLOSE, start)
  if (close < 0) return null
  const body = html.slice(start + 1, close)
  const closing = body.startsWith(DASHBOARD_HTML_CLOSING_MARK)
  const [name = ''] = DASHBOARD_HTML_TAG_NAME.exec(closing ? body.slice(1) : body) ?? []
  return { start, end: close + 1, name: name.toLowerCase(), closing, body }
}

export const attributeIn = (body: string, wanted: string): DashboardHtmlAttribute | null => {
  const text = body.slice(0, DASHBOARD_HTML_TAG_SCAN_MAX)
  const past = (from: number, goesOn: (at: number) => boolean): number => {
    let at = from
    while (at < text.length && goesOn(at)) at += 1
    return at
  }
  const spaces = (at: number): boolean => isSpace(text, at)
  let at = past(0, (each) => !isSpace(text, each))
  while (at < text.length) {
    const start = past(
      at,
      (each) => isSpace(text, each) || text.charAt(each) === DASHBOARD_HTML_CLOSING_MARK,
    )
    const nameEnd = past(
      start,
      (each) => !isSpace(text, each) && text.charAt(each) !== DASHBOARD_HTML_ASSIGN,
    )
    const name = text.slice(start, nameEnd).toLowerCase()
    const assign = past(nameEnd, spaces)
    if (text.charAt(assign) !== DASHBOARD_HTML_ASSIGN) {
      at = Math.max(assign, start + 1)
      continue
    }
    const from = past(assign + 1, spaces)
    const quote = text.charAt(from)
    const isQuoted = quote !== '' && DASHBOARD_HTML_QUOTES.includes(quote)
    const close = isQuoted
      ? text.indexOf(quote, from + 1)
      : past(from, (each) => !isSpace(text, each))
    if (close < 0) return null
    const to = isQuoted ? close + 1 : close
    if (name === wanted) return { value: text.slice(isQuoted ? from + 1 : from, close), from, to }
    at = Math.max(to, start + 1)
  }
  return null
}
