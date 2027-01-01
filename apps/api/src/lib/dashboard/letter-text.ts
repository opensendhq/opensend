import {
  DASHBOARD_HTML_ANCHOR,
  DASHBOARD_HTML_HREF,
  DASHBOARD_TRACKED_LINK_MAX,
  DASHBOARD_TRACKED_WEB_URL,
} from '#api/constants/dashboard-tracking'
import { oneLine, textOfHtml, tidyLines, withoutEntities } from '#api/lib/dashboard/mail-text'
import type { DashboardOutgoing, DashboardPorts } from '#api/types/interfaces/dashboard'
import type { DashboardHtmlTag } from '#api/types/interfaces/dashboard-tracking'
import { DASHBOARD_TEXT_LINK_DRESS } from '#api/constants/dashboard-mail-text'
import { attributeIn, nextTag } from '#api/lib/dashboard/html-tags'
import { htmlSafe } from '#api/lib/dashboard/slots'

const undressed = (address: string): string => address.replace(DASHBOARD_TEXT_LINK_DRESS, '')

const addressShown = (open: DashboardHtmlTag, inner: string): string => {
  const href = attributeIn(open.body, DASHBOARD_HTML_HREF)?.value ?? ''
  if (href.length > DASHBOARD_TRACKED_LINK_MAX) return ''
  const address = withoutEntities(href).trim()
  if (!DASHBOARD_TRACKED_WEB_URL.test(address)) return ''
  const label = oneLine(textOfHtml(inner))
  if (!label) return htmlSafe(address)
  return undressed(label) === undressed(address) ? '' : ` [${htmlSafe(address)}]`
}

export const letterTextOf = (html: string): string => {
  const pieces: string[] = []
  let written = 0
  let open: DashboardHtmlTag | null = null
  let tag = nextTag(html, 0)
  while (tag) {
    if (tag.name === DASHBOARD_HTML_ANCHOR) {
      if (tag.closing && open) {
        pieces.push(
          html.slice(written, tag.start),
          addressShown(open, html.slice(open.end, tag.start)),
        )
        written = tag.start
      }
      open = tag.closing ? null : tag
    }
    tag = nextTag(html, tag.end)
  }
  pieces.push(html.slice(written))
  return tidyLines(textOfHtml(pieces.join('')))
}

export const withWrittenText = (
  { writesText }: DashboardPorts,
  letters: DashboardOutgoing[],
): DashboardOutgoing[] =>
  writesText
    ? letters
    : letters.map((letter) => {
        const { html, text } = letter.email
        const written = html && !text?.trim() ? letterTextOf(html) : ''
        return written ? { ...letter, email: { ...letter.email, text: written } } : letter
      })
