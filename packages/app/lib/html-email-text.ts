import {
  PLAIN_TEXT_BREAKS,
  PLAIN_TEXT_BREAKS_MOST,
  PLAIN_TEXT_BULLET,
  PLAIN_TEXT_CELLS,
  PLAIN_TEXT_INDENT,
  PLAIN_TEXT_LISTS,
  PLAIN_TEXT_LISTS_MOST,
  PLAIN_TEXT_PEOPLE,
  PLAIN_TEXT_RULE,
  PLAIN_TEXT_SCHEME,
  PLAIN_TEXT_SLASH_END,
} from '@/constants/html-email-text'
import {
  HTML_EMAIL_FILL,
  HTML_EMAIL_LINK_KINDS,
  HTML_EMAIL_NO_SCHEME,
  HTML_EMAIL_URL_CONTROLS,
  HTML_TOKEN_KINDS,
  HTML_VOID_NAMES,
} from '@/constants/html-email'
import type {
  HtmlEmailList,
  HtmlEmailScan,
  HtmlEmailSkip,
  HtmlEmailTextLink,
  HtmlEmailTextRow,
  HtmlToken,
} from '@/types/interfaces/html-email'
import { htmlEmailLinkKind, isHiddenTag } from '@/lib/html-email-scan'
import { htmlAttribute, htmlTextOf, htmlWords } from '@/lib/html-email-tokens'
import { oneLine } from '@repo/api/mail-text'

const addressOf = (written: string): string => {
  const href = written.replace(HTML_EMAIL_URL_CONTROLS, '').trim()
  if (PLAIN_TEXT_PEOPLE.test(href)) {
    return href.replace(PLAIN_TEXT_PEOPLE, '').split('?', 1).join('')
  }
  const kind = htmlEmailLinkKind(href)
  const isShown =
    kind === HTML_EMAIL_LINK_KINDS.WEB ||
    kind === HTML_EMAIL_LINK_KINDS.OTHER ||
    kind === HTML_EMAIL_LINK_KINDS.PLACEHOLDER
  if (!isShown) return ''
  return href.startsWith(HTML_EMAIL_NO_SCHEME) ? `https:${href}` : href
}

const bareAddress = (address: string): string =>
  address.toLowerCase().replace(PLAIN_TEXT_SCHEME, '').replace(PLAIN_TEXT_SLASH_END, '')

const tidied = (text: string): string => {
  const lines: string[] = []
  for (const line of text.split('\n')) {
    const left = line.replace(HTML_EMAIL_FILL, '').trimEnd()
    if (left || lines.at(-1)) lines.push(left)
  }
  return lines.join('\n').trim()
}

export const htmlEmailText = ({ html, tokens }: HtmlEmailScan): string => {
  const out: string[] = []
  const lists: HtmlEmailList[] = []
  const rows: HtmlEmailTextRow[] = []
  let breaks = 0
  let line = 0
  let held = false
  let kept = 0
  let skip: HtmlEmailSkip | null = null
  let link: HtmlEmailTextLink | null = null

  const breakTo = (least: number): void => {
    if (!held) breaks = Math.max(breaks, least)
  }

  const endLine = (): void => {
    if (out.length > 0 && breaks > 0) {
      out.push('\n'.repeat(breaks))
      line += 1
    }
    breaks = 0
  }

  const put = (piece: string): void => {
    endLine()
    held = false
    if (piece.includes('\n')) line += 1
    out.push(piece)
  }

  const write = (text: string): void => {
    const last = out.at(-1) ?? '\n'
    const isStart = breaks > 0 || last.endsWith('\n') || last.endsWith(' ')
    const piece = isStart ? text.trimStart() : text
    if (piece) put(piece)
  }

  const endLink = (): void => {
    if (!link) return
    const { href, from } = link
    link = null
    const address = addressOf(href)
    const text = oneLine(out.slice(from).join(''))
    if (!address || bareAddress(text).includes(bareAddress(address))) return
    const pending = breaks
    breaks = text ? 0 : breaks
    write(text ? ` <${address}>` : `<${address}>`)
    breaks = text ? pending : 0
  }

  const startItem = (): void => {
    breakTo(1)
    const list = lists.at(-1)
    const mark = list?.ordered ? `${list.next}. ` : PLAIN_TEXT_BULLET
    if (list) list.next += 1
    put(`${PLAIN_TEXT_INDENT.repeat(Math.max(0, lists.length - 1))}${mark}`)
    held = true
  }

  const startCell = (): void => {
    const row = rows.at(-1)
    if (row?.beside) {
      breaks = 0
      write(' ')
    } else endLine()
    held = true
    if (!row) return
    row.from = out.length
    row.line = line
  }

  const endCell = (): void => {
    held = false
    const row = rows.at(-1)
    if (!row || out.length === row.from) return
    row.filled += 1
    row.beside = line === row.line
    row.pending = Math.max(row.pending, breaks)
    breaks = row.beside ? 0 : Math.max(breaks, 1)
  }

  const endRow = (): void => {
    const row = rows.pop()
    held = false
    breakTo(row && row.filled < 2 ? Math.max(1, row.pending) : 1)
  }

  const startList = (token: HtmlToken): void => {
    breakTo(lists.length > 0 ? 1 : PLAIN_TEXT_BREAKS_MOST)
    if (lists.length >= PLAIN_TEXT_LISTS_MOST) return
    const first = Number.parseInt(htmlAttribute(token, 'start') ?? '', 10)
    lists.push({ ordered: token.name === 'ol', next: Number.isNaN(first) ? 1 : first })
  }

  const openTag = (token: HtmlToken): void => {
    const { name } = token
    if (name === 'br') breakTo(Math.min(breaks + 1, PLAIN_TEXT_BREAKS_MOST))
    else if (name === 'hr') {
      breakTo(PLAIN_TEXT_BREAKS_MOST)
      put(PLAIN_TEXT_RULE)
      breakTo(PLAIN_TEXT_BREAKS_MOST)
    } else if (name === 'img') {
      const alt = oneLine(htmlAttribute(token, 'alt') ?? '')
      if (alt) write(` ${alt} `)
    } else if (name === 'a') {
      endLink()
      link = { href: htmlAttribute(token, 'href') ?? '', from: out.length }
    } else if (name === 'li') startItem()
    else if (PLAIN_TEXT_LISTS.includes(name)) startList(token)
    else if (PLAIN_TEXT_CELLS.includes(name)) startCell()
    else if (name === 'tr') {
      breakTo(1)
      rows.push({ beside: false, filled: 0, pending: 0, from: out.length, line })
    } else {
      if (name === 'pre') kept += 1
      breakTo(PLAIN_TEXT_BREAKS.get(name) ?? 0)
    }
  }

  const closeTag = ({ name }: HtmlToken): void => {
    if (name === 'a') endLink()
    else if (PLAIN_TEXT_CELLS.includes(name)) endCell()
    else if (name === 'tr') endRow()
    else if (name === 'li') {
      held = false
      breakTo(1)
    } else if (PLAIN_TEXT_LISTS.includes(name)) {
      lists.pop()
      breakTo(lists.length > 0 ? 1 : PLAIN_TEXT_BREAKS_MOST)
    } else {
      if (name === 'pre') kept = Math.max(0, kept - 1)
      breakTo(PLAIN_TEXT_BREAKS.get(name) ?? 0)
    }
  }

  for (const token of tokens) {
    const isOpen = token.kind === HTML_TOKEN_KINDS.OPEN
    if (skip) {
      if (token.name !== skip.name) continue
      if (token.kind === HTML_TOKEN_KINDS.CLOSE) skip.depth -= 1
      else if (isOpen && token.name !== 'p') skip.depth += 1
      if (skip.depth === 0) skip = null
      continue
    }
    if (isOpen && isHiddenTag(token)) {
      if (!HTML_VOID_NAMES.includes(token.name)) skip = { name: token.name, depth: 1 }
      continue
    }
    if (isOpen) openTag(token)
    else if (token.kind === HTML_TOKEN_KINDS.CLOSE) closeTag(token)
    else if (token.kind === HTML_TOKEN_KINDS.TEXT && !token.name) {
      const text = htmlTextOf(html, token)
      if (kept > 0) put(text)
      else write(htmlWords(text))
    }
  }
  endLink()
  return tidied(out.join(''))
}
