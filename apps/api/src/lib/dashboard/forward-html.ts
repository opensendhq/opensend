import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_CID_SCHEME } from '#api/constants/dashboard-content-ids'
import {
  DASHBOARD_FORWARD_BACKWARDS,
  DASHBOARD_FORWARD_DOCTYPE,
  DASHBOARD_FORWARD_DROPPED,
  DASHBOARD_FORWARD_MARGIN,
  DASHBOARD_FORWARD_PICTURE,
  DASHBOARD_FORWARD_RULE,
  DASHBOARD_FORWARD_RULE_NOTE,
  DASHBOARD_FORWARD_STRAYING,
  DASHBOARD_FORWARD_STRAYS,
  DASHBOARD_FORWARD_UNWRAPPED,
} from '#api/constants/dashboard-inboxes'
import { withoutEntities } from '#api/lib/dashboard/mail-text'
import { createLog } from '#api/lib/log'
import type { DashboardHtmlRuntime } from '#api/types/interfaces/dashboard-inboxes'

const log = createLog(DASHBOARD_LOG_SCOPE)

const staysInPlace = (rule: string): boolean => {
  const [, name, value] = DASHBOARD_FORWARD_RULE.exec(rule) ?? []
  if (!name || !value || value.includes(DASHBOARD_FORWARD_RULE_NOTE)) return false
  if (DASHBOARD_FORWARD_STRAYING.test(name)) return false
  return !(DASHBOARD_FORWARD_MARGIN.test(name) && DASHBOARD_FORWARD_BACKWARDS.test(value))
}

const styleInPlace = (given: string): string => {
  const style = withoutEntities(given)
  if (!DASHBOARD_FORWARD_STRAYS.test(style)) return given
  return style.split(';').filter(staysInPlace).join(';').replaceAll('&', '&amp;')
}

const showsFile = (address: string | null): boolean =>
  withoutEntities(address ?? '')
    .trim()
    .toLowerCase()
    .startsWith(DASHBOARD_CID_SCHEME)

export const harmlessHtml = async (html: string, withFiles: boolean): Promise<string | null> => {
  const { HTMLRewriter } = globalThis as unknown as DashboardHtmlRuntime
  const reader = new HTMLRewriter()
    .on('*', {
      element: (element) => {
        const name = element.tagName.toLowerCase()
        if (DASHBOARD_FORWARD_DROPPED.includes(name)) {
          element.remove()
          return
        }
        if (DASHBOARD_FORWARD_UNWRAPPED.includes(name)) {
          element.removeAndKeepContent()
          return
        }
        if (!withFiles && name === DASHBOARD_FORWARD_PICTURE && showsFile(element.getAttribute('src'))) {
          element.remove()
          return
        }
        const style = element.getAttribute('style')
        const kept = style === null ? null : styleInPlace(style)
        if (kept !== null && kept !== style) element.setAttribute('style', kept)
      },
    })
    .onDocument({
      comments: (comment) => {
        comment.remove()
      },
    })
  try {
    return await reader
      .transform(new Response(html.replace(DASHBOARD_FORWARD_DOCTYPE, '')))
      .text()
  } catch (cause) {
    log.warn('forward_html_unread', { cause: String(cause) })
    return null
  }
}
