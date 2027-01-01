import {
  DASHBOARD_INBOX_JOIN,
  DASHBOARD_MESSAGE_ID,
  DASHBOARD_THREAD_EXCERPT_MAX,
  DASHBOARD_THREAD_FORWARD_PREFIX,
  DASHBOARD_THREAD_FORWARDED,
  DASHBOARD_THREAD_REFERENCES_CHARS,
  DASHBOARD_THREAD_REFERENCES_MAX,
  DASHBOARD_THREAD_REPLIED,
  DASHBOARD_THREAD_REPLY_MARK,
  DASHBOARD_THREAD_REPLY_PREFIX,
  DASHBOARD_THREAD_SNIPPET_MAX,
  DASHBOARD_THREAD_TOKEN,
  DASHBOARD_THREAD_TOPIC_MAX,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_CODE_POINT_MAX,
  DASHBOARD_HALF_LETTER,
  DASHBOARD_HTML_BLOCKS,
  DASHBOARD_HTML_CELLS,
  DASHBOARD_HTML_CLOSE,
  DASHBOARD_HTML_COMMENT,
  DASHBOARD_HTML_COMMENT_END,
  DASHBOARD_HTML_ENTITIES,
  DASHBOARD_HTML_ENTITY,
  DASHBOARD_HTML_HIDDEN,
  DASHBOARD_HTML_MARKUP,
  DASHBOARD_HTML_OPEN,
  DASHBOARD_HTML_QUOTE_END,
  DASHBOARD_HTML_QUOTED,
  DASHBOARD_HTML_TAG,
  DASHBOARD_HTML_TAG_PIECE,
  DASHBOARD_SURROGATE_FIRST,
  DASHBOARD_SURROGATE_LAST,
  DASHBOARD_TEXT_BLANKS,
  DASHBOARD_TEXT_DIVIDED,
  DASHBOARD_TEXT_INTRO_END,
  DASHBOARD_TEXT_INTRO_LINES,
  DASHBOARD_TEXT_LINES,
  DASHBOARD_TEXT_QUOTE_MARK,
  DASHBOARD_TEXT_QUOTED,
  DASHBOARD_TEXT_UNSEEN,
} from '#api/constants/dashboard-mail-text'

export const cutText = (text: string, max: number): string => {
  const cut = text.slice(0, max)
  return DASHBOARD_HALF_LETTER.test(cut) ? cut.slice(0, -1) : cut
}

export const oneLine = (text: string): string =>
  text.replace(DASHBOARD_TEXT_UNSEEN, '').replace(DASHBOARD_TEXT_BLANKS, ' ').trim()

const letterOf = (code: number): string =>
  code > 0 &&
  code <= DASHBOARD_CODE_POINT_MAX &&
  !(code >= DASHBOARD_SURROGATE_FIRST && code <= DASHBOARD_SURROGATE_LAST)
    ? String.fromCodePoint(code)
    : ''

export const withoutEntities = (text: string): string =>
  text.replace(
    DASHBOARD_HTML_ENTITY,
    (whole: string, decimal?: string, hex?: string, name?: string) => {
      if (decimal) return letterOf(Number.parseInt(decimal, 10))
      if (hex) return letterOf(Number.parseInt(hex, 16))
      return DASHBOARD_HTML_ENTITIES[(name ?? '').toLowerCase()] ?? whole
    },
  )

const hiddenUntil = (html: string, name: string, from: number): number => {
  const closing = new RegExp(`</${name}[^>]{0,200}>`, 'gi')
  closing.lastIndex = from
  return closing.test(html) ? closing.lastIndex : html.length
}

export const textOfHtml = (html: string): string => {
  const pieces: string[] = []
  let at = 0
  while (at < html.length) {
    const open = html.indexOf(DASHBOARD_HTML_OPEN, at)
    if (open < 0) {
      pieces.push(html.slice(at))
      break
    }
    if (open > at) pieces.push(html.slice(at, open))
    if (html.startsWith(DASHBOARD_HTML_COMMENT, open)) {
      const end = html.indexOf(DASHBOARD_HTML_COMMENT_END, open + DASHBOARD_HTML_COMMENT.length)
      at = end < 0 ? html.length : end + DASHBOARD_HTML_COMMENT_END.length
      continue
    }
    const piece = html.slice(open, open + DASHBOARD_HTML_TAG_PIECE)
    const tag = DASHBOARD_HTML_TAG.exec(piece)
    if (!tag && !DASHBOARD_HTML_MARKUP.test(piece)) {
      pieces.push(DASHBOARD_HTML_OPEN)
      at = open + 1
      continue
    }
    const close = html.indexOf(DASHBOARD_HTML_CLOSE, open)
    if (close < 0) break
    at = close + 1
    const name = (tag?.[2] ?? '').toLowerCase()
    if (!tag?.[1] && DASHBOARD_HTML_HIDDEN.includes(name)) at = hiddenUntil(html, name, at)
    if (DASHBOARD_HTML_BLOCKS.includes(name)) pieces.push('\n')
    if (DASHBOARD_HTML_CELLS.includes(name)) pieces.push(' ')
  }
  return withoutEntities(pieces.join(''))
}

export const tidyLines = (text: string): string => {
  const lines: string[] = []
  for (const line of text.split(DASHBOARD_TEXT_LINES)) {
    const tidy = oneLine(line)
    if (tidy || lines.at(-1)) lines.push(tidy)
  }
  return lines.join('\n').trim()
}

export const plainBodyOf = (text: string | null, html: string | null): string =>
  text?.trim() ? text : textOfHtml(html ?? '')

export const excerptOf = (text: string | null, html: string | null): string =>
  cutText(oneLine(plainBodyOf(text, html)), DASHBOARD_THREAD_EXCERPT_MAX)

const introStart = (lines: string[], end: number): number => {
  let last = end
  while (last > 0 && !lines[last - 1]?.trim()) last -= 1
  if (!lines[last - 1]?.trimEnd().endsWith(DASHBOARD_TEXT_INTRO_END)) return end
  let first = last - 1
  while (first > 0 && last - first < DASHBOARD_TEXT_INTRO_LINES && lines[first - 1]?.trim()) {
    first -= 1
  }
  return first
}

const quoteStart = (lines: string[]): number =>
  lines.findIndex((line) => DASHBOARD_TEXT_QUOTED.test(line) || DASHBOARD_TEXT_DIVIDED.test(line))

const answerOf = (text: string): string => {
  const lines = text.split(DASHBOARD_TEXT_LINES)
  const quoted = quoteStart(lines)
  if (quoted < 0) return text
  const own = lines.slice(0, introStart(lines, quoted)).join('\n')
  if (oneLine(own)) return own
  return lines.map((line) => line.replace(DASHBOARD_TEXT_QUOTE_MARK, '')).join('\n')
}

export const textBeforeQuote = (text: string): string | null => {
  const lines = text.split(DASHBOARD_TEXT_LINES)
  const quoted = quoteStart(lines)
  if (quoted < 0) return null
  const divided = DASHBOARD_TEXT_DIVIDED.test(lines[quoted] ?? '')
  const goesOn = lines
    .slice(quoted)
    .some((line) => line.trim() !== '' && !DASHBOARD_TEXT_QUOTED.test(line))
  if (goesOn && !divided) return null
  const own = lines.slice(0, introStart(lines, quoted)).join('\n').trimEnd()
  return oneLine(own) ? own : null
}

const htmlQuoteStart = (html: string): number => {
  const quoted = html.search(DASHBOARD_HTML_QUOTED)
  return quoted < 0 ? quoted : html.lastIndexOf('<', quoted)
}

export const htmlBeforeQuote = (html: string): string | null => {
  const quoted = htmlQuoteStart(html)
  if (quoted <= 0) return null
  const own = html.slice(0, quoted)
  if (!oneLine(textOfHtml(own))) return null
  const [, ...after] = html.slice(quoted).split(DASHBOARD_HTML_QUOTE_END)
  return after.length > 0 && oneLine(textOfHtml(after.at(-1) ?? '')) ? null : own
}

const answeredHtml = (html: string): string => {
  const quoted = htmlQuoteStart(html)
  const own = quoted > 0 ? textOfHtml(html.slice(0, quoted)) : ''
  return oneLine(own) ? own : textOfHtml(html)
}

const ownPartOf = (text: string | null, html: string | null): string =>
  text?.trim() ? answerOf(text) : answeredHtml(html ?? '')

export const snippetOf = (text: string | null, html: string | null): string =>
  cutText(oneLine(ownPartOf(text, html)), DASHBOARD_THREAD_SNIPPET_MAX)

export const writtenIn = (text: string | null, html: string | null): string =>
  tidyLines(ownPartOf(text, html))

export const isReplySubject = (subject: string): boolean =>
  DASHBOARD_THREAD_REPLY_MARK.test(subject.trim())

export const topicOf = (inboxId: string, subject: string): string => {
  const plain = oneLine(oneLine(subject).replace(DASHBOARD_THREAD_REPLY_MARK, '')).toLowerCase()
  return plain
    ? `${inboxId}${DASHBOARD_INBOX_JOIN}${cutText(plain, DASHBOARD_THREAD_TOPIC_MAX)}`
    : ''
}

export const repliedSubject = (subject: string): string =>
  DASHBOARD_THREAD_REPLIED.test(subject.trim())
    ? subject.trim()
    : `${DASHBOARD_THREAD_REPLY_PREFIX}${subject}`.trim()

export const forwardedSubject = (subject: string): string =>
  DASHBOARD_THREAD_FORWARDED.test(subject.trim())
    ? subject.trim()
    : `${DASHBOARD_THREAD_FORWARD_PREFIX}${subject}`.trim()

export const itemsWithin = (items: readonly string[], most: number): string[] => {
  let room = most
  const end = items.findIndex((item) => {
    room -= item.length
    return room < 0
  })
  return end < 0 ? [...items] : items.slice(0, end)
}

export const messageIdsIn = (header: string): string[] => {
  const [first, ...later] = new Set(header.match(DASHBOARD_MESSAGE_ID) ?? [])
  if (!first) return []
  const newest = later.slice(1 - DASHBOARD_THREAD_REFERENCES_MAX).toReversed()
  const kept = itemsWithin(newest, DASHBOARD_THREAD_REFERENCES_CHARS - first.length)
  return [first, ...kept.toReversed()]
}

export const referencesWithin = (header: string, most: number): string => {
  const sizeOf = (text: string): number => new TextEncoder().encode(text).byteLength
  const [first, ...later] = messageIdsIn(header)
  const lineOf = (): string => [first, ...later].join(' ')
  if (!first || sizeOf(header) <= most) return header
  while (later.length > 0 && sizeOf(lineOf()) > most) later.shift()
  return lineOf()
}

export const threadIdIn = (references: readonly string[]): string | null => {
  const own = references.findLast((id) => DASHBOARD_THREAD_TOKEN.test(id))
  return own ? (DASHBOARD_THREAD_TOKEN.exec(own)?.[1] ?? null) : null
}
