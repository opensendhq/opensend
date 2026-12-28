import {
  MAIL_BLANK_LINE,
  MAIL_EDITABLE_TAGS,
  MAIL_EMPTY_LINE,
  MAIL_ESCAPED,
  MAIL_ESCAPES,
  MAIL_LINK_ADDRESS,
  MAIL_LINK_DEFAULT,
  MAIL_LINK_END,
  MAIL_LINK_HAS_SCHEME,
  MAIL_LINK_SCHEMES,
  MAIL_PICTURE_MARK,
  MAIL_STYLED,
  MAIL_TEXT_BULLET,
  MAIL_TEXT_GAPS,
  MAIL_TEXT_LINES,
  MAIL_TEXT_PARAGRAPHS,
  MAIL_TEXT_QUOTE,
  MAIL_TEXT_RULE,
} from '@/constants/dashboard-mail-editor'
import type { JSONContent } from '@tiptap/core'

const escaped = (text: string): string =>
  text.replace(MAIL_ESCAPED, (letter) => MAIL_ESCAPES[letter] ?? letter)

export const htmlOfText = (text: string): string => {
  const written = text.replace(MAIL_TEXT_LINES, '\n').trim()
  if (!written) return ''
  return written
    .split(MAIL_TEXT_PARAGRAPHS)
    .map((paragraph) => `<p>${paragraph.split('\n').map(escaped).join('<br>')}</p>`)
    .join('')
}

export const htmlWritten = (html: string): string =>
  html === MAIL_EMPTY_LINE ? '' : html.replaceAll(MAIL_EMPTY_LINE, MAIL_BLANK_LINE)

const hrefOf = (node: JSONContent | undefined): string => {
  const href: unknown = node?.marks?.find(({ type }) => type === 'link')?.attrs?.href
  return typeof href === 'string' ? href : ''
}

const isShown = (href: string, shown: string): boolean => {
  const text = shown.trim().replace(MAIL_LINK_END, '')
  const link = href.replace(MAIL_LINK_END, '')
  return link === text || link.endsWith(`:${text}`) || link.endsWith(`//${text}`)
}

const lineOf = (nodes: readonly JSONContent[]): string =>
  nodes
    .map((node, index) => {
      if (node.type === 'hardBreak') return '\n'
      if (node.text === undefined) return lineOf(node.content ?? [])
      const href = hrefOf(node)
      const ends = href !== '' && hrefOf(nodes[index + 1]) !== href
      return ends && !isShown(href, node.text) ? `${node.text} (${href})` : node.text
    })
    .join('')

const markedLines = (text: string, first: string, rest: string): string =>
  text
    .split('\n')
    .map((line, index) => `${index === 0 ? first : rest}${line}`.trimEnd())
    .join('\n')

const blockOf = (node: JSONContent): string => {
  const inside = node.content ?? []
  if (node.type === 'horizontalRule') return MAIL_TEXT_RULE
  if (node.type === 'blockquote') {
    return markedLines(blocksOf(inside), MAIL_TEXT_QUOTE, MAIL_TEXT_QUOTE)
  }
  if (node.type === 'bulletList' || node.type === 'orderedList') {
    const start = Number(node.attrs?.start ?? 1)
    return inside
      .map((item, index) => {
        const mark = node.type === 'orderedList' ? `${start + index}. ` : MAIL_TEXT_BULLET
        return markedLines(
          (item.content ?? []).map(blockOf).join('\n'),
          mark,
          ' '.repeat(mark.length),
        )
      })
      .join('\n')
  }
  return lineOf(inside)
}

const blocksOf = (nodes: readonly JSONContent[]): string => nodes.map(blockOf).join('\n\n')

export const textWritten = (page: JSONContent): string =>
  blocksOf(page.content ?? [])
    .replace(MAIL_TEXT_GAPS, '\n\n')
    .trim()

export const mailLinkOf = (typed: string): string | null => {
  const text = typed.trim()
  if (!text) return null
  const whole = MAIL_LINK_HAS_SCHEME.test(text)
    ? text
    : MAIL_LINK_ADDRESS.test(text)
      ? `mailto:${text}`
      : `${MAIL_LINK_DEFAULT}://${text}`
  try {
    const link = new URL(whole)
    return MAIL_LINK_SCHEMES.includes(link.protocol) ? link.href : null
  } catch {
    return null
  }
}

export const htmlFits = (html: string): boolean => {
  if (!html) return true
  const page = new DOMParser().parseFromString(html, 'text/html')
  if (page.querySelector(MAIL_STYLED)) return false
  return [...page.querySelectorAll('*')].every(
    (element) =>
      MAIL_EDITABLE_TAGS.includes(element.localName) &&
      (element.localName !== 'img' ||
        (element.getAttribute('src') ?? '').startsWith(MAIL_PICTURE_MARK)),
  )
}
