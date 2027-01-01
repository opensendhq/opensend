import {
  DASHBOARD_BASE64_PADDING,
  DASHBOARD_BASE64_PLUS,
  DASHBOARD_BASE64_SLASH,
  DASHBOARD_BASE64_URL_LOW,
  DASHBOARD_BASE64_URL_MINUS,
  DASHBOARD_HTML_ANCHOR,
  DASHBOARD_HTML_HREF,
  DASHBOARD_HTML_TAG_SCAN_MAX,
  DASHBOARD_TRACKED_ADDED_MAX,
  DASHBOARD_TRACKED_ADDRESS_LABEL,
  DASHBOARD_TRACKED_BODY_END,
  DASHBOARD_TRACKED_KINDS,
  DASHBOARD_TRACKED_LABEL_HTML_MAX,
  DASHBOARD_TRACKED_LABEL_MAX,
  DASHBOARD_TRACKED_LINK_MAX,
  DASHBOARD_TRACKED_LINK_PARTS,
  DASHBOARD_TRACKED_LINKS_MAX,
  DASHBOARD_TRACKED_OPEN_PARTS,
  DASHBOARD_TRACKED_OPT_OUT,
  DASHBOARD_TRACKED_PURPOSE,
  DASHBOARD_TRACKED_SEPARATOR,
  DASHBOARD_TRACKED_SIGNATURE_LENGTH,
  DASHBOARD_TRACKED_WEB_URL,
  dashboardTrackingPixel,
} from '#api/constants/dashboard-tracking'
import type {
  DashboardEmailRow,
  DashboardEnv,
  DashboardOutgoing,
  DashboardPorts,
  DashboardSendTracking,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardHtmlTag,
  DashboardTrackedAnchor,
  DashboardTrackedMark,
} from '#api/types/interfaces/dashboard-tracking'
import { oneLine, textOfHtml, withoutEntities } from '#api/lib/dashboard/mail-text'
import type { DashboardTrackedKind } from '#api/types/types/dashboard-tracking'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { attributeIn, nextTag } from '#api/lib/dashboard/html-tags'
import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { API_PATHS } from '#api/constants/api-paths'
import { htmlSafe } from '#api/lib/dashboard/slots'
import { sameText } from '#api/lib/dashboard/seal'
import { fillPath } from '#api/constants/paths'
import { createLog } from '#api/lib/log'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const tracksHereOf = (env: DashboardEnv): boolean =>
  publicAddressOf(env.API_URL ?? '') !== null

const packed = (url: string): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(url)))
    .replace(DASHBOARD_BASE64_PADDING, '')
    .replace(DASHBOARD_BASE64_PLUS, '-')
    .replace(DASHBOARD_BASE64_SLASH, '_')

const unpacked = (text: string): string | null => {
  try {
    const plain = text
      .replace(DASHBOARD_BASE64_URL_MINUS, '+')
      .replace(DASHBOARD_BASE64_URL_LOW, '/')
    return new TextDecoder().decode(Uint8Array.from(atob(plain), (each) => each.charCodeAt(0)))
  } catch {
    return null
  }
}

const tokenOf = async (
  ports: DashboardPorts,
  kind: DashboardTrackedKind,
  parts: string[],
): Promise<string | null> => {
  const subject = parts.join(DASHBOARD_TRACKED_SEPARATOR)
  const signature = await ports.sign(`${DASHBOARD_TRACKED_PURPOSE}${kind}:${subject}`)
  return signature
    ? [subject, signature.slice(0, DASHBOARD_TRACKED_SIGNATURE_LENGTH)].join(
        DASHBOARD_TRACKED_SEPARATOR,
      )
    : null
}

export const trackedMarkOf = async (
  ports: DashboardPorts,
  kind: DashboardTrackedKind,
  token: string,
): Promise<DashboardTrackedMark | null> => {
  const parts = token.split(DASHBOARD_TRACKED_SEPARATOR)
  const isLink = kind === DASHBOARD_TRACKED_KINDS.LINK
  const wanted = isLink ? DASHBOARD_TRACKED_LINK_PARTS : DASHBOARD_TRACKED_OPEN_PARTS
  const [workspaceId, emailId, link = ''] = parts
  if (parts.length !== wanted || !workspaceId || !emailId) return null
  const expected = await tokenOf(ports, kind, parts.slice(0, -1))
  if (!expected || !sameText(expected, token)) return null
  const url = isLink ? unpacked(link) : null
  return isLink && !url ? null : { workspaceId, emailId, url }
}

const isReachable = (url: string): boolean =>
  DASHBOARD_TRACKED_WEB_URL.test(url) && URL.canParse(url)

const saysItsAddress = (inner: string): boolean => {
  if (inner.length > DASHBOARD_TRACKED_LABEL_HTML_MAX) return false
  const label = oneLine(textOfHtml(inner))
  return label.length <= DASHBOARD_TRACKED_LABEL_MAX && DASHBOARD_TRACKED_ADDRESS_LABEL.test(label)
}

const anchorOf = (
  open: DashboardHtmlTag,
  inner: string,
  ours: string[],
): DashboardTrackedAnchor | null => {
  if (DASHBOARD_TRACKED_OPT_OUT.test(open.body.slice(0, DASHBOARD_HTML_TAG_SCAN_MAX))) return null
  const href = attributeIn(open.body, DASHBOARD_HTML_HREF)
  if (!href || href.value.length > DASHBOARD_TRACKED_LINK_MAX) return null
  const url = withoutEntities(href.value).trim()
  if (!isReachable(url) || ours.some((start) => url.startsWith(start))) return null
  if (saysItsAddress(inner)) return null
  const at = open.start + 1
  return { from: at + href.from, to: at + href.to, url }
}

const anchorsIn = (html: string, ours: string[]): DashboardTrackedAnchor[] => {
  const anchors: DashboardTrackedAnchor[] = []
  const urls = new Set<string>()
  let open: DashboardHtmlTag | null = null
  let tag = nextTag(html, 0)
  while (tag) {
    if (tag.name === DASHBOARD_HTML_ANCHOR && !tag.closing) open = tag
    if (tag.name === DASHBOARD_HTML_ANCHOR && tag.closing && open) {
      const anchor = anchorOf(open, html.slice(open.end, tag.start), ours)
      const hasRoom = anchor && (urls.has(anchor.url) || urls.size < DASHBOARD_TRACKED_LINKS_MAX)
      if (anchor && hasRoom) {
        urls.add(anchor.url)
        anchors.push(anchor)
      }
      open = null
    }
    tag = nextTag(html, tag.end)
  }
  return anchors
}

const ownLinksOf = (apiUrl: string): string[] =>
  [API_PATHS.DASHBOARD_UNSUBSCRIBE, API_PATHS.DASHBOARD_TRACKED_LINK].map(
    (path) => `${apiUrl}${fillPath(path, { token: '' })}`,
  )

const withCountedLinks = async (
  ports: DashboardPorts,
  apiUrl: string,
  { workspaceId, id }: DashboardEmailRow,
  html: string,
): Promise<string> => {
  const anchors = anchorsIn(html, ownLinksOf(apiUrl))
  const urls = [...new Set(anchors.map(({ url }) => url))]
  const links = new Map(
    await Promise.all(
      urls.map(async (url): Promise<[string, string | null]> => {
        const token = await tokenOf(ports, DASHBOARD_TRACKED_KINDS.LINK, [
          workspaceId,
          id,
          packed(url),
        ])
        const link = token && `${apiUrl}${fillPath(API_PATHS.DASHBOARD_TRACKED_LINK, { token })}`
        return [url, link && link.length <= DASHBOARD_TRACKED_LINK_MAX ? link : null]
      }),
    ),
  )
  const pieces: string[] = []
  let room = DASHBOARD_TRACKED_ADDED_MAX
  let at = 0
  for (const { from, to, url } of anchors) {
    const link = links.get(url)
    if (!link || link.length > room) continue
    room -= link.length
    pieces.push(html.slice(at, from), `"${htmlSafe(link)}"`)
    at = to
  }
  return [...pieces, html.slice(at)].join('')
}

const withCountedOpen = async (
  ports: DashboardPorts,
  apiUrl: string,
  { workspaceId, id }: DashboardEmailRow,
  html: string,
): Promise<string> => {
  const token = await tokenOf(ports, DASHBOARD_TRACKED_KINDS.OPEN, [workspaceId, id])
  if (!token) return html
  const pixel = dashboardTrackingPixel(
    htmlSafe(`${apiUrl}${fillPath(API_PATHS.DASHBOARD_TRACKED_OPEN, { token })}`),
  )
  const end = [...html.matchAll(DASHBOARD_TRACKED_BODY_END)].at(-1)?.index ?? html.length
  return `${html.slice(0, end)}${pixel}${html.slice(end)}`
}

export const withOwnTracking = async (
  ports: DashboardPorts,
  letters: DashboardOutgoing[],
  { opens, clicks }: DashboardSendTracking,
): Promise<DashboardOutgoing[]> => {
  const { apiUrl, tracksHere } = ports
  if (!tracksHere || !apiUrl || !(opens || clicks)) return letters
  const countedIn = async (email: DashboardEmailRow, written: string): Promise<string> => {
    const html = clicks ? await withCountedLinks(ports, apiUrl, email, written) : written
    return opens ? withCountedOpen(ports, apiUrl, email, html) : html
  }
  return Promise.all(
    letters.map(async (letter) => {
      const { email } = letter
      if (!email.html) return letter
      try {
        return { ...letter, email: { ...email, html: await countedIn(email, email.html) } }
      } catch (cause) {
        log.error('tracking_left_out', { emailId: email.id, cause })
        return letter
      }
    }),
  )
}
